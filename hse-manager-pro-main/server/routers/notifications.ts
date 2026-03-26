import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { notifyOwner } from "../_core/notification";

/**
 * Notification Router
 * Handles alerts for:
 * - New incidents created
 * - High-risk incidents
 * - Overdue actions
 * - Risk threshold breaches
 * - Compliance violations
 */

export const notificationsRouter = router({
  /**
   * Send incident alert
   */
  alertNewIncident: protectedProcedure
    .input(
      z.object({
        incidentCode: z.string(),
        title: z.string(),
        severity: z.enum(["low", "medium", "high", "critical"]),
        location: z.string(),
        reportedBy: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const severityColors = {
          low: "🟢",
          medium: "🟡",
          high: "🟠",
          critical: "🔴",
        };

        const color = severityColors[input.severity];

        const message = `
**${color} New Incident Reported**

**Code:** ${input.incidentCode}
**Title:** ${input.title}
**Severity:** ${input.severity.toUpperCase()}
**Location:** ${input.location}
**Reported By:** ${input.reportedBy}

**Action Required:** Review and investigate this incident immediately.
        `;

        const result = await notifyOwner({
          title: `[${input.severity.toUpperCase()}] New Incident: ${input.title}`,
          content: message,
        });

        return { success: result };
      } catch (error) {
        console.error("[Notifications] AlertNewIncident error:", error);
        return { success: false };
      }
    }),

  /**
   * Send overdue action alert
   */
  alertOverdueAction: protectedProcedure
    .input(
      z.object({
        actionCode: z.string(),
        title: z.string(),
        dueDate: z.date(),
        assignedTo: z.string(),
        priority: z.enum(["low", "medium", "high", "critical"]),
        daysOverdue: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const priorityEmoji = {
          low: "🔵",
          medium: "🟡",
          high: "🟠",
          critical: "🔴",
        };

        const emoji = priorityEmoji[input.priority];

        const message = `
**${emoji} OVERDUE ACTION ALERT**

**Code:** ${input.actionCode}
**Title:** ${input.title}
**Priority:** ${input.priority.toUpperCase()}
**Assigned To:** ${input.assignedTo}
**Due Date:** ${input.dueDate.toLocaleDateString()}
**Days Overdue:** ${input.daysOverdue}

**Action Required:** This action is overdue and requires immediate attention.
        `;

        const result = await notifyOwner({
          title: `[OVERDUE] Action ${input.actionCode} - ${input.daysOverdue} days late`,
          content: message,
        });

        return { success: result };
      } catch (error) {
        console.error("[Notifications] AlertOverdueAction error:", error);
        return { success: false };
      }
    }),

  /**
   * Send high-risk alert
   */
  alertHighRisk: protectedProcedure
    .input(
      z.object({
        riskCode: z.string(),
        title: z.string(),
        riskLevel: z.enum(["low", "medium", "high", "very_high"]),
        riskScore: z.number(),
        hazard: z.string(),
        location: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const riskEmoji = {
          low: "🟢",
          medium: "🟡",
          high: "🟠",
          very_high: "🔴",
        };

        const emoji = riskEmoji[input.riskLevel];

        const message = `
**${emoji} HIGH RISK IDENTIFIED**

**Code:** ${input.riskCode}
**Title:** ${input.title}
**Risk Level:** ${input.riskLevel.toUpperCase()}
**Risk Score:** ${input.riskScore}/25
**Hazard:** ${input.hazard}
**Location:** ${input.location}

**Action Required:** Implement control measures immediately.
        `;

        const result = await notifyOwner({
          title: `[${input.riskLevel.toUpperCase()}] Risk Alert: ${input.title}`,
          content: message,
        });

        return { success: result };
      } catch (error) {
        console.error("[Notifications] AlertHighRisk error:", error);
        return { success: false };
      }
    }),

  /**
   * Send compliance violation alert
   */
  alertComplianceViolation: protectedProcedure
    .input(
      z.object({
        violationType: z.string(),
        regulation: z.string(),
        description: z.string(),
        severity: z.enum(["warning", "critical"]),
        deadline: z.date().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const severityEmoji = {
          warning: "⚠️",
          critical: "🚨",
        };

        const emoji = severityEmoji[input.severity];

        const message = `
**${emoji} COMPLIANCE VIOLATION DETECTED**

**Type:** ${input.violationType}
**Regulation:** ${input.regulation}
**Severity:** ${input.severity.toUpperCase()}
**Description:** ${input.description}
${input.deadline ? `**Deadline:** ${input.deadline.toLocaleDateString()}` : ""}

**Action Required:** Address this compliance issue immediately to avoid penalties.
        `;

        const result = await notifyOwner({
          title: `[COMPLIANCE] ${input.violationType} - ${input.regulation}`,
          content: message,
        });

        return { success: result };
      } catch (error) {
        console.error("[Notifications] AlertComplianceViolation error:", error);
        return { success: false };
      }
    }),

  /**
   * Send daily summary alert
   */
  sendDailySummary: protectedProcedure
    .input(
      z.object({
        date: z.date(),
        newIncidents: z.number(),
        openActions: z.number(),
        overdueActions: z.number(),
        highRisks: z.number(),
        completedActions: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const message = `
**📊 DAILY HSE SUMMARY**

**Date:** ${input.date.toLocaleDateString()}

**Incidents:**
- New Incidents: ${input.newIncidents}

**Actions:**
- Open Actions: ${input.openActions}
- Overdue Actions: ${input.overdueActions} ⚠️
- Completed Today: ${input.completedActions}

**Risks:**
- High Risk Items: ${input.highRisks}

**Status:** ${input.overdueActions > 0 ? "⚠️ Requires Attention" : "✅ On Track"}
        `;

        const result = await notifyOwner({
          title: `Daily HSE Summary - ${input.date.toLocaleDateString()}`,
          content: message,
        });

        return { success: result };
      } catch (error) {
        console.error("[Notifications] SendDailySummary error:", error);
        return { success: false };
      }
    }),

  /**
   * Send action completion reminder
   */
  sendActionReminder: protectedProcedure
    .input(
      z.object({
        actionCode: z.string(),
        title: z.string(),
        dueDate: z.date(),
        assignedTo: z.string(),
        daysUntilDue: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const urgency =
          input.daysUntilDue <= 1
            ? "🔴 URGENT"
            : input.daysUntilDue <= 3
              ? "🟠 HIGH"
              : "🟡 MEDIUM";

        const message = `
**${urgency} ACTION REMINDER**

**Code:** ${input.actionCode}
**Title:** ${input.title}
**Assigned To:** ${input.assignedTo}
**Due Date:** ${input.dueDate.toLocaleDateString()}
**Days Until Due:** ${input.daysUntilDue}

**Reminder:** Please complete this action on time.
        `;

        const result = await notifyOwner({
          title: `Reminder: Action ${input.actionCode} due in ${input.daysUntilDue} days`,
          content: message,
        });

        return { success: result };
      } catch (error) {
        console.error("[Notifications] SendActionReminder error:", error);
        return { success: false };
      }
    }),

  /**
   * Send incident investigation update
   */
  sendInvestigationUpdate: protectedProcedure
    .input(
      z.object({
        incidentCode: z.string(),
        title: z.string(),
        status: z.enum(["reported", "investigating", "action_required", "closed"]),
        rootCause: z.string().optional(),
        nextSteps: z.string(),
        investigator: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const statusEmoji = {
          reported: "📋",
          investigating: "🔍",
          action_required: "⚠️",
          closed: "✅",
        };

        const emoji = statusEmoji[input.status];

        const message = `
**${emoji} INCIDENT INVESTIGATION UPDATE**

**Code:** ${input.incidentCode}
**Title:** ${input.title}
**Status:** ${input.status.toUpperCase()}
**Investigator:** ${input.investigator}

${input.rootCause ? `**Root Cause:** ${input.rootCause}` : ""}

**Next Steps:** ${input.nextSteps}
        `;

        const result = await notifyOwner({
          title: `Update: Incident ${input.incidentCode} - ${input.status}`,
          content: message,
        });

        return { success: result };
      } catch (error) {
        console.error("[Notifications] SendInvestigationUpdate error:", error);
        return { success: false };
      }
    }),

  /**
   * Send action verification notification
   */
  sendVerificationNotification: protectedProcedure
    .input(
      z.object({
        actionCode: z.string(),
        title: z.string(),
        completedBy: z.string(),
        verifiedBy: z.string(),
        evidence: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const message = `
**✅ ACTION VERIFIED AND CLOSED**

**Code:** ${input.actionCode}
**Title:** ${input.title}
**Completed By:** ${input.completedBy}
**Verified By:** ${input.verifiedBy}

**Verification Evidence:**
${input.evidence}

**Status:** This action has been successfully completed and verified.
        `;

        const result = await notifyOwner({
          title: `Verified: Action ${input.actionCode} - ${input.title}`,
          content: message,
        });

        return { success: result };
      } catch (error) {
        console.error("[Notifications] SendVerificationNotification error:", error);
        return { success: false };
      }
    }),
});
