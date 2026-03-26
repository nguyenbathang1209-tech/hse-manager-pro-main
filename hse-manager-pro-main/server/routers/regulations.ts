import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { regulations } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const regulationsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        regulationCode: z.string().min(1),
        description: z.string().optional(),
        category: z.string(),
        effectiveDate: z.date(),
        expiryDate: z.date().optional(),
        applicableDepartments: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const code = `REG-${Date.now()}`;
        await db.insert(regulations).values({
          code,
          title: input.title,
          regulationCode: input.regulationCode,
          description: input.description,
          category: input.category,
          effectiveDate: input.effectiveDate,
          expiryDate: input.expiryDate,
          applicableDepartments: JSON.stringify(input.applicableDepartments || []),
          complianceStatus: "compliant",
          createdBy: ctx.user.id,
        });

        return { success: true, code };
      } catch (error) {
        console.error("[Regulations] Create error:", error);
        return { success: false };
      }
    }),

  list: protectedProcedure
    .input(
      z.object({
        category: z.string().optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        let query: any = db.select().from(regulations);
        if (input.category) {
          query = query.where(eq(regulations.category, input.category));
        }

        const data = await query
          .orderBy(desc(regulations.createdAt))
          .limit(input.limit)
          .offset(input.offset);

        return { success: true, data };
      } catch (error) {
        console.error("[Regulations] List error:", error);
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
          .from(regulations)
          .where(eq(regulations.id, input.id))
          .limit(1);

        return { success: true, data: data[0] };
      } catch (error) {
        console.error("[Regulations] GetById error:", error);
        return { success: false };
      }
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        complianceStatus: z.enum(["compliant", "non_compliant", "partial", "not_applicable"]).optional(),
        summary: z.string().optional(),
        nextReviewDate: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const updates: Record<string, any> = {};
        if (input.complianceStatus) updates.complianceStatus = input.complianceStatus;
        if (input.summary) updates.summary = input.summary;
        if (input.nextReviewDate) updates.nextReviewDate = input.nextReviewDate;

        await db
          .update(regulations)
          .set(updates)
          .where(eq(regulations.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Regulations] Update error:", error);
        return { success: false };
      }
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(regulations).where(eq(regulations.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Regulations] Delete error:", error);
        return { success: false };
      }
    }),
});
