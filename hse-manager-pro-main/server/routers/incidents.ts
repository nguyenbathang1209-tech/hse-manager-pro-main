import { z } from "zod";
import { checkRole, managerProcedure, protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { incidents, actions, risks } from "../../drizzle/schema";
import { eq, and, desc, inArray } from "drizzle-orm";
import { nanoid } from "nanoid";
import { TRPCError } from "@trpc/server";
import {
  canAccessIncident,
  getVisibleUserIdsForFilter,
} from "../_core/rbac";

const createRoles = ["employee", "supervisor", "manager"] as const;
const updateStatusNonCloseRoles = ["supervisor", "manager"] as const;

export const incidentsRouter = router({
  create: protectedProcedure
    .use(checkRole(createRoles))
    .input(
      z.object({
        code: z.string().min(1, "Code is required"),
        title: z.string().min(1, "Title is required"),
        description: z.string().optional(),
        type: z.enum(["near_miss", "unsafe_act", "unsafe_condition", "incident", "accident"]),
        severity: z.enum(["low", "medium", "high", "critical"]),
        location: z.string().optional(),
        affectedPersons: z.number().default(0),
        witnesses: z.string().optional(),
        riskId: z.number().optional(),
        riskTitle: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        let riskId = input.riskId;

        if (!riskId && input.riskTitle) {
          await db.insert(risks).values({
            code: `RISK-${nanoid(8)}`,
            title: input.riskTitle,
            hazard: input.description || "Auto-generated from incident",
            location: input.location,
            likelihood: 3,
            severity: input.severity === "critical" ? 5 : input.severity === "high" ? 4 : 3,
            initialRiskScore: 9,
            riskLevel: "medium",
            owner: ctx.user.id,
          });
          const newRisk = await db.select().from(risks).where(eq(risks.title, input.riskTitle)).limit(1);
          riskId = newRisk[0]?.id;
        }

        await db.insert(incidents).values({
          code: input.code,
          title: input.title,
          description: input.description,
          type: input.type,
          severity: input.severity,
          status: "reported",
          location: input.location,
          reportedBy: ctx.user.id,
          affectedPersons: input.affectedPersons,
          witnesses: input.witnesses,
          riskId,
        });

        const newIncident = await db
          .select()
          .from(incidents)
          .where(eq(incidents.code, input.code))
          .limit(1);

        return newIncident[0] || null;
      } catch (error) {
        console.error("[Incidents] Create error:", error);
        throw new Error("Failed to create incident");
      }
    }),

  updateStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["reported", "investigating", "action_required", "closed"]),
        investigator: z.number().optional(),
        immediateCause: z.string().optional(),
        rootCause: z.string().optional(),
        rootCauseJson: z.string().optional(),
        rootCauseMethod: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      try {
        const current = await db.select().from(incidents).where(eq(incidents.id, input.id)).limit(1);
        if (!current[0]) throw new Error("Incident not found");

        const incident = current[0];
        const ok = await canAccessIncident(db, ctx.user, incident.reportedBy);
        if (!ok) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Forbidden (10003)" });
        }

        if (input.status === "closed") {
          if (ctx.user.role !== "manager") {
            throw new TRPCError({ code: "FORBIDDEN", message: "Forbidden (10003)" });
          }
        } else {
          if (!updateStatusNonCloseRoles.includes(ctx.user.role as "supervisor" | "manager")) {
            throw new TRPCError({ code: "FORBIDDEN", message: "Forbidden (10003)" });
          }
        }

        if (input.status === "investigating") {
          if (incident.status !== "reported") throw new Error("Can only start investigation from reported status");
        }

        if (input.status === "action_required") {
          if (incident.status !== "investigating") throw new Error("Must investigate before requiring actions");
          if (!incident.rootCause && !input.rootCause) throw new Error("Root cause required before actions");
        }

        if (input.status === "closed") {
          if (incident.status !== "action_required") throw new Error("Must have actions before closing");
          const actionsCount = await db
            .select()
            .from(actions)
            .where(and(eq(actions.source, "incident"), eq(actions.sourceId, input.id)));
          if (actionsCount.length === 0) throw new Error("At least one action required to close incident");
          const openActions = actionsCount.filter((a) => a.status !== "closed");
          if (openActions.length > 0) throw new Error("All actions must be closed before closing incident");
        }

        await db
          .update(incidents)
          .set({
            status: input.status,
            investigator: input.investigator,
            immediateCause: input.immediateCause,
            rootCause: input.rootCause ?? incident.rootCause,
            rootCauseJson: input.rootCauseJson,
            rootCauseMethod: input.rootCauseMethod,
            updatedAt: new Date(),
          })
          .where(eq(incidents.id, input.id));

        if (input.status === "action_required" && incident.status !== "action_required") {
          await db.insert(actions).values({
            code: `ACTION-${nanoid(8)}`,
            title: `Action for incident ${incident.code}`,
            description: `Auto-generated action for root cause: ${input.rootCause ?? incident.rootCause}`,
            source: "incident",
            sourceId: input.id,
            assignedTo: ctx.user.id,
            assignedBy: ctx.user.id,
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            priority: incident.severity === "critical" ? "critical" : "high",
            status: "open",
          });
        }

        return { success: true };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[Incidents] Update status error:", error);
        throw error;
      }
    }),

  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        severity: z.enum(["low", "medium", "high", "critical"]).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const row = await db.select().from(incidents).where(eq(incidents.id, input.id)).limit(1);
      if (!row[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Incident not found" });

      const inc = row[0];
      const ok = await canAccessIncident(db, ctx.user, inc.reportedBy);
      if (!ok) throw new TRPCError({ code: "FORBIDDEN", message: "Forbidden (10003)" });

      if (ctx.user.role === "employee") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Forbidden (10003)" });
      }

      const updates: Record<string, unknown> = {};
      if (input.title !== undefined) updates.title = input.title;
      if (input.description !== undefined) updates.description = input.description;
      if (input.severity !== undefined) updates.severity = input.severity;
      updates.updatedAt = new Date();

      await db.update(incidents).set(updates).where(eq(incidents.id, input.id));
      const updated = await db.select().from(incidents).where(eq(incidents.id, input.id)).limit(1);
      return updated[0] || null;
    }),

  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
        status: z.enum(["reported", "investigating", "action_required", "closed"]).optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) return [];

      try {
        const teamIds = await getVisibleUserIdsForFilter(db, ctx.user);
        let query = db.select().from(incidents);
        const conds = [];
        if (input.status) conds.push(eq(incidents.status, input.status));
        if (teamIds !== null) conds.push(inArray(incidents.reportedBy, teamIds));
        if (conds.length === 1) {
          query = query.where(conds[0]) as typeof query;
        } else if (conds.length === 2) {
          query = query.where(and(conds[0], conds[1])) as typeof query;
        }

        const result = await query
          .orderBy(desc(incidents.createdAt))
          .limit(input.limit)
          .offset(input.offset);
        return result;
      } catch (error) {
        console.error("[Incidents] List error:", error);
        return [];
      }
    }),

  get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
    const db = await getDb();
    if (!db) return null;

    try {
      const result = await db.select().from(incidents).where(eq(incidents.id, input.id)).limit(1);
      if (!result[0]) return null;

      const ok = await canAccessIncident(db, ctx.user, result[0].reportedBy);
      if (!ok) return null;

      const relatedActions = await db
        .select()
        .from(actions)
        .where(and(eq(actions.source, "incident"), eq(actions.sourceId, input.id)));

      return {
        ...result[0],
        actions: relatedActions,
      };
    } catch (error) {
      console.error("[Incidents] Get error:", error);
      return null;
    }
  }),

  delete: managerProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    try {
      await db.delete(incidents).where(eq(incidents.id, input.id));
      return { success: true };
    } catch (error) {
      console.error("[Incidents] Delete error:", error);
      throw new Error("Failed to delete incident");
    }
  }),
});
