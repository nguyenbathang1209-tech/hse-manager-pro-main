import { router, checkRole, protectedProcedure, managerProcedure } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { hsePlans, hsePlanActivities } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

const sm = protectedProcedure.use(checkRole(["supervisor", "manager"]));

export const hsePlansRouter = router({
  list: sm.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const plans = await db.select().from(hsePlans);
    // TODO: Add relations when needed
    return plans;
  }),

  create: managerProcedure
    .input(
      z.object({
        year: z.number(),
        title: z.string(),
        objectives: z.string().optional(),
        activities: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const code = `PLAN-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase()}`;

      const result = await db.insert(hsePlans).values({
        code,
        year: input.year,
        title: input.title,
        objectives: input.objectives,
        activities: input.activities,
        status: "draft",
        createdBy: ctx.user.id,
      });

      return { id: (result as any).insertId || 0, code };
    }),

  update: managerProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        objectives: z.string().optional(),
        activities: z.string().optional(),
        status: z.enum(["draft", "approved", "in_progress", "completed"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .update(hsePlans)
        .set({
          title: input.title,
          objectives: input.objectives,
          activities: input.activities,
          status: input.status,
        })
        .where(eq(hsePlans.id, input.id));

      return { success: true };
    }),

  delete: managerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db.delete(hsePlans).where(eq(hsePlans.id, input.id));
      return { success: true };
    }),

  // Activities management
  addActivity: managerProcedure
    .input(
      z.object({
        planId: z.number(),
        title: z.string(),
        description: z.string().optional(),
        responsible: z.number(),
        deadline: z.string(),
        priority: z.enum(["low", "medium", "high"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const result = await db.insert(hsePlanActivities).values({
        planId: input.planId,
        title: input.title,
        description: input.description,
        responsible: input.responsible,
        deadline: input.deadline,
        priority: input.priority || "medium",
        status: "pending",
      });

      return { id: (result as any).insertId || 0 };
    }),

  updateActivity: managerProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["pending", "in_progress", "completed", "overdue"]).optional(),
        title: z.string().optional(),
        deadline: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db
        .update(hsePlanActivities)
        .set({
          status: input.status,
          title: input.title,
          deadline: input.deadline,
        })
        .where(eq(hsePlanActivities.id, input.id));

      return { success: true };
    }),

  deleteActivity: managerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await db.delete(hsePlanActivities).where(eq(hsePlanActivities.id, input.id));
      return { success: true };
    }),
});
