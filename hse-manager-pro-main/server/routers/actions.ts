import { z } from "zod";
import { checkRole, managerProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { actions } from "../../drizzle/schema";
import { eq, and, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  canUpdateAction,
  getVisibleUserIdsForFilter,
} from "../_core/rbac";

const createRoles = ["supervisor", "manager"] as const;

export const actionsRouter = router({
  create: protectedProcedure
    .use(checkRole(createRoles))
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
        await db.insert(actions).values({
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

        const newAction = await db.select().from(actions).where(eq(actions.code, input.code)).limit(1);

        return newAction[0] || null;
      } catch (error) {
        console.error("[Actions] Create error:", error);
        throw new Error("Failed to create action");
      }
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    try {
      const teamIds = await getVisibleUserIdsForFilter(db, ctx.user);
      if (teamIds === null) {
        return db.select().from(actions);
      }
      return db.select().from(actions).where(inArray(actions.assignedTo, teamIds));
    } catch (error) {
      console.error("[Actions] List error:", error);
      return [];
    }
  }),

  listBySource: protectedProcedure
    .input(
      z.object({
        source: z.enum(["incident", "inspection", "risk", "audit", "other"]),
        sourceId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        const rows = await db
          .select()
          .from(actions)
          .where(and(eq(actions.source, input.source), eq(actions.sourceId, input.sourceId)));
        const teamIds = await getVisibleUserIdsForFilter(db, ctx.user);
        if (teamIds === null) return rows;
        return rows.filter((a) => teamIds.includes(a.assignedTo));
      } catch (error) {
        console.error("[Actions] ListBySource error:", error);
        return [];
      }
    }),

  get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
    const db = await getDb();
    if (!db) return null;

    try {
      const result = await db.select().from(actions).where(eq(actions.id, input.id)).limit(1);
      const row = result[0];
      if (!row) return null;
      const teamIds = await getVisibleUserIdsForFilter(db, ctx.user);
      if (teamIds === null) return row;
      if (teamIds.includes(row.assignedTo)) return row;
      if (ctx.user.role === "supervisor" && row.assignedBy === ctx.user.id) return row;
      return null;
    } catch (error) {
      console.error("[Actions] Get error:", error);
      return null;
    }
  }),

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
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const cur = await db.select().from(actions).where(eq(actions.id, input.id)).limit(1);
      if (!cur[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Action not found" });
      const action = cur[0];

      if (input.status === "closed") {
        if (ctx.user.role !== "manager") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Forbidden (10003)" });
        }
      } else {
        const can = await canUpdateAction(db, ctx.user, action);
        if (!can) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Forbidden (10003)" });
        }
      }

      try {
        const updates: Record<string, unknown> = {};
        if (input.title) updates.title = input.title;
        if (input.description !== undefined) updates.description = input.description;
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

  checkOverdue: managerProcedure.mutation(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);
      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);

      const openActions = await db.select().from(actions).where(eq(actions.status, "open"));

      let updatedCount = 0;

      for (const action of openActions) {
        if (action.dueDate < now && action.status !== "overdue") {
          await db
            .update(actions)
            .set({
              status: "overdue",
              updatedAt: now,
            })
            .where(eq(actions.id, action.id));
          updatedCount++;
        }

        let escalationLevel = action.escalationLevel || 0;
        let lastEscalation = action.lastEscalation;

        if (action.dueDate < oneDayAgo && escalationLevel < 1) {
          escalationLevel = 1;
          lastEscalation = now;
        } else if (action.dueDate < threeDaysAgo && escalationLevel < 2) {
          escalationLevel = 2;
          lastEscalation = now;
        } else if (action.dueDate < fiveDaysAgo && escalationLevel < 3) {
          escalationLevel = 3;
          lastEscalation = now;
        }

        if (escalationLevel !== action.escalationLevel) {
          await db
            .update(actions)
            .set({
              escalationLevel,
              lastEscalation,
              updatedAt: now,
            })
            .where(eq(actions.id, action.id));
        }
      }

      return { updatedCount };
    } catch (error) {
      console.error("[Actions] Check overdue error:", error);
      throw new Error("Failed to check overdue actions");
    }
  }),

  delete: managerProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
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

  getOverdue: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    try {
      const now = new Date();
      const teamIds = await getVisibleUserIdsForFilter(db, ctx.user);
      let rows = await db.select().from(actions).where(eq(actions.status, "open"));
      if (teamIds !== null) {
        rows = rows.filter((a) => teamIds.includes(a.assignedTo));
      }
      return rows.filter((action) => new Date(action.dueDate) < now);
    } catch (error) {
      console.error("[Actions] GetOverdue error:", error);
      return [];
    }
  }),

  getMyActions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    try {
      const result = await db.select().from(actions).where(eq(actions.assignedTo, ctx.user.id));
      return result;
    } catch (error) {
      console.error("[Actions] GetMyActions error:", error);
      return [];
    }
  }),

  startAction: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const cur = await db.select().from(actions).where(eq(actions.id, input.id)).limit(1);
    if (!cur[0]) throw new TRPCError({ code: "NOT_FOUND" });
    const can = await canUpdateAction(db, ctx.user, cur[0]);
    if (!can) throw new TRPCError({ code: "FORBIDDEN", message: "Forbidden (10003)" });

    try {
      await db.update(actions).set({ status: "in_progress" }).where(eq(actions.id, input.id));

      const updated = await db.select().from(actions).where(eq(actions.id, input.id)).limit(1);
      return updated[0] || null;
    } catch (error) {
      console.error("[Actions] StartAction error:", error);
      throw new Error("Failed to start action");
    }
  }),

  completeAction: managerProcedure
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
