import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { reports } from "../../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";

export const reportsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        type: z.enum(["daily", "weekly", "monthly"]),
        period: z.string(),
        dueDate: z.date(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const code = `RPT-${Date.now()}`;
        await db.insert(reports).values({
          code,
          title: input.title,
          description: input.description,
          type: input.type,
          period: input.period,
          dueDate: input.dueDate,
          status: "draft",
          createdBy: ctx.user.id,
        });

        return { success: true, code };
      } catch (error) {
        console.error("[Reports] Create error:", error);
        return { success: false, error: "Failed to create report" };
      }
    }),

  list: protectedProcedure
    .input(
      z.object({
        type: z.enum(["daily", "weekly", "monthly"]).optional(),
        status: z.enum(["draft", "submitted", "completed"]).optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const conditions: any[] = [];
        if (input.type) conditions.push(eq(reports.type, input.type));
        if (input.status) conditions.push(eq(reports.status, input.status));

        let query: any = db.select().from(reports);
        if (conditions.length > 0) {
          query = query.where(and(...conditions));
        }

        const data = await query
          .orderBy(desc(reports.createdAt))
          .limit(input.limit)
          .offset(input.offset);

        return { success: true, data };
      } catch (error) {
        console.error("[Reports] List error:", error);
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
          .from(reports)
          .where(eq(reports.id, input.id))
          .limit(1);

        return { success: true, data: data[0] };
      } catch (error) {
        console.error("[Reports] GetById error:", error);
        return { success: false };
      }
    }),

  updateContent: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        content: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(reports)
          .set({ content: input.content })
          .where(eq(reports.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Reports] UpdateContent error:", error);
        return { success: false };
      }
    }),

  submit: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(reports)
          .set({
            status: "submitted",
            submittedBy: ctx.user.id,
            submittedDate: new Date(),
          })
          .where(eq(reports.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Reports] Submit error:", error);
        return { success: false };
      }
    }),

  complete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(reports)
          .set({
            status: "completed",
            completedDate: new Date(),
          })
          .where(eq(reports.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Reports] Complete error:", error);
        return { success: false };
      }
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(reports).where(eq(reports.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Reports] Delete error:", error);
        return { success: false };
      }
    }),
});
