import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { inspections } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const inspectionsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(1),
        area: z.string(),
        type: z.enum(["inspection", "audit", "walkthrough"]),
        checklist: z.array(z.string()).optional(),
        inspectionDate: z.date(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const code = `INS-${Date.now()}`;
        await db.insert(inspections).values({
          code,
          title: input.title,
          area: input.area,
          type: input.type,
          checklist: JSON.stringify(input.checklist || []),
          status: "planned",
          inspectionDate: input.inspectionDate,
          inspectedBy: ctx.user.id,
        });

        return { success: true, code };
      } catch (error) {
        console.error("[Inspections] Create error:", error);
        return { success: false };
      }
    }),

  list: protectedProcedure
    .input(
      z.object({
        type: z.enum(["inspection", "audit", "walkthrough"]).optional(),
        status: z.enum(["planned", "in_progress", "completed", "closed"]).optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        let query: any = db.select().from(inspections);
        if (input.type) {
          query = query.where(eq(inspections.type, input.type));
        }

        const data = await query
          .orderBy(desc(inspections.createdAt))
          .limit(input.limit)
          .offset(input.offset);

        return { success: true, data };
      } catch (error) {
        console.error("[Inspections] List error:", error);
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
          .from(inspections)
          .where(eq(inspections.id, input.id))
          .limit(1);

        return { success: true, data: data[0] };
      } catch (error) {
        console.error("[Inspections] GetById error:", error);
        return { success: false };
      }
    }),

  addFindings: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        findings: z.array(z.string()),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(inspections)
          .set({
            findings: JSON.stringify(input.findings),
            status: "completed",
          })
          .where(eq(inspections.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Inspections] AddFindings error:", error);
        return { success: false };
      }
    }),

  approve: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(inspections)
          .set({
            status: "closed",
            approvedBy: ctx.user.id,
            approvalDate: new Date(),
          })
          .where(eq(inspections.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Inspections] Approve error:", error);
        return { success: false };
      }
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(inspections).where(eq(inspections.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Inspections] Delete error:", error);
        return { success: false };
      }
    }),
});
