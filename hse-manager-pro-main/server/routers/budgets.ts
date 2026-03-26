import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { budgets } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const budgetsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        category: z.string(),
        description: z.string().optional(),
        plannedAmount: z.number().positive(),
        currency: z.string().default("USD"),
        fiscalYear: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const code = `BDG-${Date.now()}`;
        await db.insert(budgets).values({
          code,
          title: input.title,
          category: input.category,
          description: input.description,
          plannedAmount: input.plannedAmount.toString(),
          actualAmount: "0",
          currency: input.currency,
          fiscalYear: input.fiscalYear,
          status: "planned",
          createdBy: ctx.user.id,
        });

        return { success: true, code };
      } catch (error) {
        console.error("[Budgets] Create error:", error);
        return { success: false };
      }
    }),

  list: protectedProcedure
    .input(
      z.object({
        fiscalYear: z.string().optional(),
        status: z.enum(["planned", "approved", "in_progress", "completed", "cancelled"]).optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        let query: any = db.select().from(budgets);
        if (input.fiscalYear) {
          query = query.where(eq(budgets.fiscalYear, input.fiscalYear));
        }

        const data = await query
          .orderBy(desc(budgets.createdAt))
          .limit(input.limit)
          .offset(input.offset);

        return { success: true, data };
      } catch (error) {
        console.error("[Budgets] List error:", error);
        return { success: false, data: [] };
      }
    }),

  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const data = await db
          .select()
          .from(budgets)
          .where(eq(budgets.id, input.id))
          .limit(1);

        return { success: true, data: data[0] };
      } catch (error) {
        console.error("[Budgets] GetById error:", error);
        return { success: false };
      }
    }),

  updateActual: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        actualAmount: z.number().nonnegative(),
        status: z.enum(["planned", "approved", "in_progress", "completed", "cancelled"]).optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const updates: Record<string, any> = {
          actualAmount: input.actualAmount.toString(),
        };
        if (input.status) updates.status = input.status;

        await db
          .update(budgets)
          .set(updates)
          .where(eq(budgets.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Budgets] UpdateActual error:", error);
        return { success: false };
      }
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(budgets).where(eq(budgets.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Budgets] Delete error:", error);
        return { success: false };
      }
    }),
});
