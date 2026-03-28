import { z } from "zod";
import { checkRole, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { dailyLogs } from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

const sm = protectedProcedure.use(checkRole(["supervisor", "manager"]));

export const dailyLogsRouter = router({
  /**
   * Create daily HSE log
   */
  create: sm
    .input(
      z.object({
        date: z.date(),
        shift: z.enum(["morning", "afternoon", "night"]),
        location: z.string().optional(),
        checklistItems: z.string().optional(), // JSON
        unsafeActs: z.string().optional(), // JSON
        unsafeConditions: z.string().optional(), // JSON
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const result = await db.insert(dailyLogs).values({
          date: input.date,
          shift: input.shift,
          location: input.location,
          checklistItems: input.checklistItems,
          unsafeActs: input.unsafeActs,
          unsafeConditions: input.unsafeConditions,
          reportedBy: ctx.user.id,
          status: "draft",
        });

        const newLog = await db
          .select()
          .from(dailyLogs)
          .where(and(
            eq(dailyLogs.date, input.date),
            eq(dailyLogs.shift, input.shift),
            eq(dailyLogs.reportedBy, ctx.user.id)
          ))
          .limit(1);

        return newLog[0] || null;
      } catch (error) {
        console.error("[DailyLogs] Create error:", error);
        throw new Error("Failed to create daily log");
      }
    }),

  /**
   * Get daily logs
   */
  list: sm
    .input(z.object({
      limit: z.number().min(1).max(100).default(50),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        const result = await db.select()
          .from(dailyLogs)
          .orderBy(desc(dailyLogs.date))
          .limit(input.limit)
          .offset(input.offset);
        return result;
      } catch (error) {
        console.error("[DailyLogs] List error:", error);
        return [];
      }
    }),

  /**
   * Update daily log
   */
  update: sm
    .input(
      z.object({
        id: z.number(),
        checklistItems: z.string().optional(),
        unsafeActs: z.string().optional(),
        unsafeConditions: z.string().optional(),
        status: z.enum(["draft", "submitted", "reviewed"]).optional(),
        supervisor: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        await db.update(dailyLogs)
          .set({
            checklistItems: input.checklistItems,
            unsafeActs: input.unsafeActs,
            unsafeConditions: input.unsafeConditions,
            status: input.status,
            supervisor: input.supervisor,
            updatedAt: new Date(),
          })
          .where(eq(dailyLogs.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[DailyLogs] Update error:", error);
        throw new Error("Failed to update daily log");
      }
    }),
});