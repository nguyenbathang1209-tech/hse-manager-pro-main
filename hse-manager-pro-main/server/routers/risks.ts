import { z } from "zod";
import { checkRole, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { risks } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export const risksRouter = router({
  /**
   * Create new risk
   */
  create: protectedProcedure
    .use(checkRole(["supervisor", "manager"]))
    .input(
      z.object({
        code: z.string().min(1, "Code is required"),
        title: z.string().min(1, "Title is required"),
        description: z.string().optional(),
        hazard: z.string().min(1, "Hazard is required"),
        location: z.string().optional(),
        activity: z.string().optional(),
        likelihood: z.number().min(1).max(5),
        severity: z.number().min(1).max(5),
        controlMeasures: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        // Calculate risk score and level
        const initialRiskScore = input.likelihood * input.severity;
        let riskLevel: "low" | "medium" | "high" | "very_high";

        if (initialRiskScore <= 4) riskLevel = "low";
        else if (initialRiskScore <= 8) riskLevel = "medium";
        else if (initialRiskScore <= 15) riskLevel = "high";
        else riskLevel = "very_high";

        const result = await db.insert(risks).values({
          code: input.code,
          title: input.title,
          description: input.description,
          hazard: input.hazard,
          location: input.location,
          activity: input.activity,
          likelihood: input.likelihood,
          severity: input.severity,
          initialRiskScore,
          riskLevel,
          controlMeasures: input.controlMeasures,
          status: "identified",
          owner: ctx.user.id,
        });

        const newRisk = await db.select().from(risks).where(eq(risks.code, input.code)).limit(1);
        return newRisk[0] || null;
      } catch (error) {
        console.error("[Risks] Create error:", error);
        throw new Error("Failed to create risk");
      }
    }),

  /**
   * Get all risks
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) return [];

    try {
      const result = await db.select().from(risks);
      return result;
    } catch (error) {
      console.error("[Risks] List error:", error);
      return [];
    }
  }),

  /**
   * Get risk by ID
   */
  get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
    const db = await getDb();
    if (!db) return null;

    try {
      const result = await db.select().from(risks).where(eq(risks.id, input.id)).limit(1);
      return result[0] || null;
    } catch (error) {
      console.error("[Risks] Get error:", error);
      return null;
    }
  }),

  /**
   * Update risk
   */
  update: protectedProcedure
    .use(checkRole(["supervisor", "manager"]))
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        likelihood: z.number().min(1).max(5).optional(),
        severity: z.number().min(1).max(5).optional(),
        controlMeasures: z.string().optional(),
        status: z.enum(["identified", "assessed", "controlled", "monitored", "closed"]).optional(),
        residualLikelihood: z.number().min(1).max(5).optional(),
        residualSeverity: z.number().min(1).max(5).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const updates: Record<string, any> = {};
        if (input.title) updates.title = input.title;
        if (input.description) updates.description = input.description;
        if (input.likelihood) updates.likelihood = input.likelihood;
        if (input.severity) updates.severity = input.severity;
        if (input.controlMeasures) updates.controlMeasures = input.controlMeasures;
        if (input.status) updates.status = input.status;
        if (input.residualLikelihood) updates.residualLikelihood = input.residualLikelihood;
        if (input.residualSeverity) updates.residualSeverity = input.residualSeverity;

        // Recalculate residual risk score if needed
        if (input.residualLikelihood && input.residualSeverity) {
          updates.residualRiskScore = input.residualLikelihood * input.residualSeverity;
        }

        await db.update(risks).set(updates).where(eq(risks.id, input.id));

        const updated = await db.select().from(risks).where(eq(risks.id, input.id)).limit(1);
        return updated[0] || null;
      } catch (error) {
        console.error("[Risks] Update error:", error);
        throw new Error("Failed to update risk");
      }
    }),

  /**
   * Delete risk
   */
  delete: protectedProcedure
    .use(checkRole(["supervisor", "manager"]))
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        await db.delete(risks).where(eq(risks.id, input.id));
        return { success: true };
      } catch (error) {
        console.error("[Risks] Delete error:", error);
        throw new Error("Failed to delete risk");
      }
    }),
});
