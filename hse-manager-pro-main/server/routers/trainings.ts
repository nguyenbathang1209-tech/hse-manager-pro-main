import { z } from "zod";
import { managerProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { trainings, trainingParticipants } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const trainingsRouter = router({
  create: managerProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        trainer: z.string(),
        trainingDate: z.date(),
        duration: z.number().optional(),
        location: z.string().optional(),
        certificateExpiry: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const code = `TRN-${Date.now()}`;
        await db.insert(trainings).values({
          code,
          name: input.name,
          description: input.description,
          trainer: input.trainer,
          trainingDate: input.trainingDate,
          duration: input.duration,
          location: input.location,
          certificateExpiry: input.certificateExpiry,
          status: "planned",
          createdBy: ctx.user.id,
        });

        return { success: true, code };
      } catch (error) {
        console.error("[Trainings] Create error:", error);
        return { success: false };
      }
    }),

  list: protectedProcedure
    .input(
      z.object({
        status: z.enum(["planned", "in_progress", "completed", "cancelled"]).optional(),
        limit: z.number().default(50),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        let query: any = db.select().from(trainings);
        if (input.status) {
          query = query.where(eq(trainings.status, input.status));
        }

        const data = await query
          .orderBy(desc(trainings.createdAt))
          .limit(input.limit)
          .offset(input.offset);

        return { success: true, data };
      } catch (error) {
        console.error("[Trainings] List error:", error);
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
          .from(trainings)
          .where(eq(trainings.id, input.id))
          .limit(1);

        return { success: true, data: data[0] };
      } catch (error) {
        console.error("[Trainings] GetById error:", error);
        return { success: false };
      }
    }),

  addParticipant: managerProcedure
    .input(
      z.object({
        trainingId: z.number(),
        userId: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.insert(trainingParticipants).values({
          trainingId: input.trainingId,
          userId: input.userId,
          status: "registered",
        });

        return { success: true };
      } catch (error) {
        console.error("[Trainings] AddParticipant error:", error);
        return { success: false };
      }
    }),

  completeParticipant: managerProcedure
    .input(
      z.object({
        participantId: z.number(),
        score: z.number().min(0).max(100).optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const updates: Record<string, any> = {
          status: "completed",
          completionDate: new Date(),
          certificateIssueDate: new Date(),
        };
        if (input.score !== undefined) updates.score = input.score;

        await db
          .update(trainingParticipants)
          .set(updates)
          .where(eq(trainingParticipants.id, input.participantId));

        return { success: true };
      } catch (error) {
        console.error("[Trainings] CompleteParticipant error:", error);
        return { success: false };
      }
    }),

  getParticipants: protectedProcedure
    .input(z.object({ trainingId: z.number() }))
    .query(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        const data = await db
          .select()
          .from(trainingParticipants)
          .where(eq(trainingParticipants.trainingId, input.trainingId));

        return { success: true, data };
      } catch (error) {
        console.error("[Trainings] GetParticipants error:", error);
        return { success: false, data: [] };
      }
    }),

  updateStatus: managerProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["planned", "in_progress", "completed", "cancelled"]),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db
          .update(trainings)
          .set({ status: input.status })
          .where(eq(trainings.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Trainings] UpdateStatus error:", error);
        return { success: false };
      }
    }),

  delete: managerProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      try {
        const db = await getDb();
        if (!db) throw new Error("Database not available");

        await db.delete(trainings).where(eq(trainings.id, input.id));

        return { success: true };
      } catch (error) {
        console.error("[Trainings] Delete error:", error);
        return { success: false };
      }
    }),
});
