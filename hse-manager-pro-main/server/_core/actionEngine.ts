/**
 * AI Action Engine
 * Executes commands based on parsed intents
 */

import { getDb } from "../db";
import { reminders, sopDocuments, actions, incidents, risks, aiCommandsLog } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { parseDate, normalizeFrequency, normalizeDay } from "./intentParser";
import { nanoid } from "nanoid";

export interface ActionExecutionResult {
  success: boolean;
  actionType: string;
  result: Record<string, unknown>;
  error?: string;
}

/**
 * Generate code by prefix
 */
function generateCode(prefix: string): string {
  return `${prefix}${nanoid(8).toUpperCase()}`;
}

/**
 * Create a reminder
 */
export async function executeCreateReminder(
  userId: number,
  data: Record<string, unknown>
): Promise<ActionExecutionResult> {
  try {
    console.log('[ActionEngine] executeCreateReminder called', { userId, data });
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const title = String(data.title || "");
    const dueDate = parseDate(String(data.dueDate || "tomorrow"));
    const frequency = normalizeFrequency(String(data.frequency || "once"));
    const day = normalizeDay(String(data.day || ""));
    const time = String(data.time || "09:00");
    const description = String(data.description || "");
    console.log('[ActionEngine] Reminder values', { title, dueDate, frequency, day, time, description });
    const result = await db
      .insert(reminders)
      .values({
        userId,
        title,
        description: description || null,
        dueDate: new Date(dueDate),
        frequency: frequency || "once",
        day: day || null,
        time,
        source: "ai",
        status: "active",
        createdBy: userId,
      })
      .then(() => ({ id: "new", success: true }));
    console.log('[ActionEngine] Reminder insert result', result);
    return {
      success: true,
      actionType: "create_reminder",
      result: {
        title,
        dueDate,
        frequency,
        day,
        time,
        message: `	 Reminder created: "${title}" scheduled for ${dueDate}${frequency && frequency !== "once" ? ` (${frequency})` : ""}`,
      },
    };
  } catch (error) {
    console.error('[ActionEngine] Reminder error', error);
    return {
      success: false,
      actionType: "create_reminder",
      result: {},
      error: `Failed to create reminder: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Create a SOP document
 */
export async function executeCreateSOP(userId: number, data: Record<string, unknown>): Promise<ActionExecutionResult> {
  try {
    console.log('[ActionEngine] executeCreateSOP called', { userId, data });
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const title = String(data.title || "");
    const content = String(data.content || "");
    const category = String(data.category || "procedure");
    const department = String(data.department || "");
    const code = generateCode("SOP");
    console.log('[ActionEngine] SOP values', { title, content, category, department, code });
    const result = await db
      .insert(sopDocuments)
      .values({
        code,
        title,
        content,
        category,
        department: department || null,
        status: "draft",
        createdBy: userId,
      })
      .then(() => ({ id: code, success: true }));
    console.log('[ActionEngine] SOP insert result', result);
    return {
      success: true,
      actionType: "create_sop",
      result: {
        code,
        title,
        category,
        department: department || "General",
        message: `	 SOP document created: "${title}" (${code})`,
      },
    };
  } catch (error) {
    console.error('[ActionEngine] SOP error', error);
    return {
      success: false,
      actionType: "create_sop",
      result: {},
      error: `Failed to create SOP: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Create an action (CAPA)
 */
export async function executeCreateAction(
  userId: number,
  data: Record<string, unknown>
): Promise<ActionExecutionResult> {
  try {
    console.log('[ActionEngine] executeCreateAction called', { userId, data });
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const title = String(data.title || "");
    const dueDate = parseDate(String(data.dueDate || "tomorrow"));
    const description = String(data.description || "");
    const priority = String(data.priority || "medium");
    const code = generateCode("ACT");
    console.log('[ActionEngine] Action values', { title, dueDate, description, priority, code });
    const result = await db
      .insert(actions)
      .values({
        code,
        title,
        description: description || null,
        source: "other",
        assignedTo: userId,
        assignedBy: userId,
        dueDate: new Date(dueDate),
        priority: priority as "low" | "medium" | "high" | "critical",
        status: "open",
      })
      .then(() => ({ id: code, success: true }));
    console.log('[ActionEngine] Action insert result', result);
    return {
      success: true,
      actionType: "create_action",
      result: {
        code,
        title,
        dueDate,
        priority,
        message: `✅ Action created: "${title}" (${code}) - Due: ${dueDate} [${priority.toUpperCase()}]`,
      },
    };
  } catch (error) {
    console.error('[ActionEngine] Action error', error);
    return {
      success: false,
      actionType: "create_action",
      result: {},
      error: `Failed to create action: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Create an incident
 */
export async function executeCreateIncident(
  userId: number,
  data: Record<string, unknown>
): Promise<ActionExecutionResult> {
  try {
    console.log('[ActionEngine] executeCreateIncident called', { userId, data });
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const description = String(data.description || "");
    const type = String(data.type || "incident");
    const severity = String(data.severity || "medium");
    const location = String(data.location || "");
    const code = generateCode("INC");
    console.log('[ActionEngine] Incident values', { description, type, severity, location, code });
    const result = await db
      .insert(incidents)
      .values({
        code,
        title: description.substring(0, 100),
        description,
        type: type as any,
        severity: severity as any,
        location: location || null,
        reportedBy: userId,
        status: "reported",
      })
      .then(() => ({ id: code, success: true }));
    console.log('[ActionEngine] Incident insert result', result);
    return {
      success: true,
      actionType: "create_incident",
      result: {
        code,
        title: description.substring(0, 50),
        type,
        severity,
        message: `✅ Incident reported: ${description.substring(0, 60)}... (${code}) [${severity.toUpperCase()}]`,
      },
    };
  } catch (error) {
    console.error('[ActionEngine] Incident error', error);
    return {
      success: false,
      actionType: "create_incident",
      result: {},
      error: `Failed to create incident: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Create a risk
 */
export async function executeCreateRisk(userId: number, data: Record<string, unknown>): Promise<ActionExecutionResult> {
  try {
    console.log('[ActionEngine] executeCreateRisk called', { userId, data });
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const hazard = String(data.hazard || "");
    const area = String(data.area || "");
    const likelihood = Number(data.likelihood || 3);
    const severity = Number(data.severity || 3);
    const code = generateCode("RISK");
    const riskScore = likelihood * severity;
    // Determine risk level
    let riskLevel = "low";
    if (riskScore >= 20) riskLevel = "very_high";
    else if (riskScore >= 12) riskLevel = "high";
    else if (riskScore >= 6) riskLevel = "medium";
    console.log('[ActionEngine] Risk values', { hazard, area, likelihood, severity, code, riskScore, riskLevel });
    const result = await db
      .insert(risks)
      .values({
        code,
        title: hazard.substring(0, 100),
        hazard,
        location: area || null,
        likelihood,
        severity,
        initialRiskScore: riskScore,
        riskLevel: riskLevel as any,
        status: "identified",
        owner: userId,
      })
      .then(() => ({ id: code, success: true }));
    console.log('[ActionEngine] Risk insert result', result);
    return {
      success: true,
      actionType: "create_risk",
      result: {
        code,
        hazard: hazard.substring(0, 60),
        likelihood,
        severity,
        riskScore,
        riskLevel,
        message: `✅ Risk registered: "${hazard.substring(0, 50)}..." (${code}) - Score: ${riskScore}/25 [${riskLevel.toUpperCase()}]`,
      },
    };
  } catch (error) {
    console.error('[ActionEngine] Risk error', error);
    return {
      success: false,
      actionType: "create_risk",
      result: {},
      error: `Failed to create risk: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Search documents (mock implementation)
 */
export async function executeSearchDocument(
  _userId: number,
  data: Record<string, unknown>
): Promise<ActionExecutionResult> {
  try {
    const query = String(data.query || "");
    const category = String(data.category || "");

    // In a real system, this would search the documents table
    // For now, return mock results
    return {
      success: true,
      actionType: "search_document",
      result: {
        query,
        category,
        results: [
          {
            title: "HSE Manual",
            category: "policy",
            relevance: 0.95,
          },
          {
            title: "Safety Procedures",
            category: "procedure",
            relevance: 0.87,
          },
        ],
        message: `✅ Found 2 documents matching "${query}"${category ? ` in ${category}` : ""}`,
      },
    };
  } catch (error) {
    return {
      success: false,
      actionType: "search_document",
      result: {},
      error: `Failed to search documents: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}

/**
 * Log AI command execution
 */
export async function logAICommand(
  userId: number,
  userMessage: string,
  intent: string,
  requestJson: string,
  responseJson: string,
  actionResult: ActionExecutionResult,
  executionTime: number
): Promise<void> {
  try {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    
    await db.insert(aiCommandsLog).values({
      userId,
      userMessage,
      intent,
      requestJson,
      responseJson,
      actionExecuted: actionResult.success,
      actionType: actionResult.actionType,
      actionResult: JSON.stringify(actionResult.result),
      status: actionResult.success ? "success" : "failed",
      errorMessage: actionResult.error || null,
      executionTime,
    });
  } catch (error) {
    console.error("Failed to log AI command:", error);
  }
}
