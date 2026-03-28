import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { sopDocuments } from "../../drizzle/schema";

export const sopRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1, "Title is required"),
        content: z.string().min(10, "Content must be at least 10 characters"),
        category: z.string(),
        department: z.string().optional(),
        regulationId: z.number().optional(),
        filePath: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const code = `SOP-${Date.now()}`;
        const result = await db.insert(sopDocuments).values({
          code,
          title: input.title,
          content: input.content,
          category: input.category,
          department: input.department || null,
          status: "draft",
          version: 1,
          createdBy: ctx.user.id,
          filePath: input.filePath || null,
        });

        console.log("[SOP] Created:", code);
        return { success: true, code };
      } catch (error) {
        console.error("[SOP] Create error:", error);
        throw new Error("Failed to create SOP");
      }
    }),

  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    try {
      const result = await db.select().from(sopDocuments);
      return result;
    } catch (error) {
      console.error("[SOP] List error:", error);
      return [];
    }
  }),

  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      try {
        const result = await db
          .select()
          .from(sopDocuments)
          .where(sopDocuments.id === input.id)
          .limit(1);

        return result[0] || null;
      } catch (error) {
        console.error("[SOP] Get error:", error);
        return null;
      }
    }),
});
