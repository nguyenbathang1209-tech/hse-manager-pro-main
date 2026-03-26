import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { actions } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const actionsRouter = router({
  /**
   * Create new action (CAPA)
   */
  create: protectedProcedure
    .input(
      z.object({
        code: z.string().min(1, "Code is required"),
        title: z.string().min(1, "Title is required"),
        description: z.string().optional(),
        source: z.enum(["incident", "inspection", "risk", "audit", "other"]),
        sourceId: z.number().optional(),
        assignedTo: z.number(),
        dueDate: z.date(),
        priority: z.enum(["low", "medium", "high", "critical"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const result = await db.insert(actions).values({
          code: input.code,
          title: input.title,
          description: input.description,
          source: input.source,
          sourceId: input.sourceId,
          assignedTo: input.assignedTo,
          assignedBy: ctx.user.id,
          dueDate: input.dueDate,
          priority: input.priority,
          status: "open",
        });

        const newAction = await db
          .select()
          .from(actions)
          .where(eq(actions.code, input.code))
          .limit(1);

        return newAction[0] || null;
      } catch (error) {
        console.error("[Actions] Create error:", error);
        throw new Error("Failed to create action");
      }
    }),

  /**
   * Get all actions
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    try {
      const result = await db.select().from(actions);
      return result;
    } catch (error) {
      console.error("[Actions] List error:", error);
      return [];
    }
  }),

  /**
   * Get actions by source (incident, risk, etc.)
   */
  listBySource: protectedProcedure
    .input(
      z.object({
        source: z.enum(["incident", "inspection", "risk", "audit", "other"]),
        sourceId: z.number(),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        const result = await db
          .select()
          .from(actions)
          .where(and(eq(actions.source, input.source), eq(actions.sourceId, input.sourceId)));
        return result;
      } catch (error) {
        console.error("[Actions] ListBySource error:", error);
        return [];
      }
    }),

  /**
   * Get action by ID
   */
  get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const db = await getDb();
    if (!db) return null;

    try {
      const result = await db.select().from(actions).where(eq(actions.id, input.id)).limit(1);
      return result[0] || null;
    } catch (error) {
      console.error("[Actions] Get error:", error);
      return null;
    }
  }),

  /**
   * Update action
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        status: z.enum(["open", "in_progress", "overdue", "closed"]).optional(),
        priority: z.enum(["low", "medium", "high", "critical"]).optional(),
        dueDate: z.date().optional(),
        completionDate: z.date().optional(),
        verificationEvidence: z.string().optional(),
        verifiedBy: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const updates: Record<string, any> = {};
        if (input.title) updates.title = input.title;
        if (input.description) updates.description = input.description;
        if (input.status) updates.status = input.status;
        if (input.priority) updates.priority = input.priority;
        if (input.dueDate) updates.dueDate = input.dueDate;
        if (input.completionDate) updates.completionDate = input.completionDate;
        if (input.verificationEvidence) updates.verificationEvidence = input.verificationEvidence;
        if (input.verifiedBy) updates.verifiedBy = input.verifiedBy;

        await db.update(actions).set(updates).where(eq(actions.id, input.id));

        const updated = await db.select().from(actions).where(eq(actions.id, input.id)).limit(1);
        return updated[0] || null;
      } catch (error) {
        console.error("[Actions] Update error:", error);
        throw new Error("Failed to update action");
      }
    }),

  /**
   * Check and update overdue actions with escalation
   */
  checkOverdue: protectedProcedure.mutation(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);

      // Get open actions
      const openActions = await db.select().from(actions).where(eq(actions.status, "open"));

      let updatedCount = 0;

      for (const action of openActions) {
        if (action.dueDate < now && action.status !== "overdue") {
          // Mark as overdue
          await db.update(actions).set({
            status: "overdue",
            updatedAt: now,
          }).where(eq(actions.id, action.id));
          updatedCount++;
        }

        // Escalation logic
        let escalationLevel = action.escalationLevel || 0;
        let lastEscalation = action.lastEscalation;

        if (action.dueDate < oneDayAgo && escalationLevel < 1) {
          escalationLevel = 1; // Warning
          lastEscalation = now;
          // TODO: Send warning notification
        } else if (action.dueDate < threeDaysAgo && escalationLevel < 2) {
          escalationLevel = 2; // Notify manager
          lastEscalation = now;
          // TODO: Notify manager
        } else if (action.dueDate < fiveDaysAgo && escalationLevel < 3) {
          escalationLevel = 3; // Escalate
          lastEscalation = now;
          // TODO: Escalate action
        }

        if (escalationLevel !== action.escalationLevel) {
          await db.update(actions).set({
            escalationLevel,
            lastEscalation,
            updatedAt: now,
          }).where(eq(actions.id, action.id));
        }
      }

      return { updatedCount };
    } catch (error) {
      console.error("[Actions] Check overdue error:", error);
      throw new Error("Failed to check overdue actions");
    }
  }),

  /**
   * Delete action
   */
  delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      await db.delete(actions).where(eq(actions.id, input.id));
      return { success: true };
    } catch (error) {
      console.error("[Actions] Delete error:", error);
      throw new Error("Failed to delete action");
    }
  }),

  /**
   * Get overdue actions
   */
  getOverdue: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    try {
      const now = new Date();
      const result = await db
        .select()
        .from(actions)
        .where(
          and(
            eq(actions.status, "open"),
            // dueDate is before now
          )
        );

      // Filter in memory for overdue (since SQL comparison might be tricky with dates)
      return result.filter((action: any) => new Date(action.dueDate) < now);
    } catch (error) {
      console.error("[Actions] GetOverdue error:", error);
      return [];
    }
  }),

  /**
   * Get actions assigned to current user
   */
  getMyActions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    try {
      const result = await db
        .select()
        .from(actions)
        .where(eq(actions.assignedTo, ctx.user.id));
      return result;
    } catch (error) {
      console.error("[Actions] GetMyActions error:", error);
      return [];
    }
  }),

  /**
   * Mark action as in progress
   */
  startAction: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        await db.update(actions).set({ status: "in_progress" }).where(eq(actions.id, input.id));

        const updated = await db.select().from(actions).where(eq(actions.id, input.id)).limit(1);
        return updated[0] || null;
      } catch (error) {
        console.error("[Actions] StartAction error:", error);
        throw new Error("Failed to start action");
      }
    }),

  /**
   * Complete action with verification
   */
  completeAction: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        verificationEvidence: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const now = new Date();
        await db
          .update(actions)
          .set({
            status: "closed",
            completionDate: now,
            verificationEvidence: input.verificationEvidence,
            verifiedBy: ctx.user.id,
            verificationDate: now,
          })
          .where(eq(actions.id, input.id));

        const updated = await db.select().from(actions).where(eq(actions.id, input.id)).limit(1);
        return updated[0] || null;
      } catch (error) {
        console.error("[Actions] CompleteAction error:", error);
        throw new Error("Failed to complete action");
      }
    }),
});
