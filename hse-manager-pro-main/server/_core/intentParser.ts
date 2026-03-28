/**
 * Intent Parser Module
 * Validates and parses AI-generated intents
 */

import { z } from "zod";

// Intent types
export type Intent =
  | "create_reminder"
  | "create_sop"
  | "create_action"
  | "create_incident"
  | "create_risk"
  | "search_document"
  | "update_status"
  | "unknown";

// Zod schemas for validation
export const ReminderDataSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  dueDate: z.string().min(1, "Due date is required"),
  frequency: z.enum(["once", "daily", "weekly", "monthly"]).optional(),
  day: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:mm format").optional(),
});

export const SOPDataSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(10, "Content must be at least 10 characters"),
  category: z.string().min(1, "Category is required"),
  department: z.string().optional(),
});

export const ActionDataSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).optional(),
  dueDate: z.string().min(1, "Due date is required"),
});

export const IncidentDataSchema = z.object({
  description: z.string().min(1, "Description is required"),
  type: z.enum(["near_miss", "unsafe_act", "unsafe_condition", "incident", "accident"]),
  severity: z.enum(["low", "medium", "high", "critical"]),
  location: z.string().optional(),
});

export const RiskDataSchema = z.object({
  hazard: z.string().min(1, "Hazard is required"),
  area: z.string().optional(),
  likelihood: z.number().min(1).max(5),
  severity: z.number().min(1).max(5),
});

export const SearchDataSchema = z.object({
  query: z.string().min(1, "Search query is required"),
  category: z.string().optional(),
});

export const UpdateStatusSchema = z.object({
  moduleType: z.string(),
  moduleId: z.number(),
  newStatus: z.string(),
});

/**
 * Parse and validate intent and data
 */
export interface ParsedCommand {
  intent: Intent;
  data: Record<string, unknown>;
  isValid: boolean;
  errors?: string[];
}

export function parseIntent(obj: any): ParsedCommand {
  if (!obj || typeof obj !== "object" || typeof obj.intent !== "string" || typeof obj.data !== "object") {
    return { intent: "unknown", data: {}, isValid: false, errors: ["Invalid AI JSON structure"] };
  }
  let schema;
  let normalizedIntent: Intent = "unknown";
  switch (obj.intent.toLowerCase().trim()) {
    case "create_reminder":
      normalizedIntent = "create_reminder";
      schema = ReminderDataSchema;
      break;
    case "create_sop":
      normalizedIntent = "create_sop";
      schema = SOPDataSchema;
      break;
    case "create_action":
      normalizedIntent = "create_action";
      schema = ActionDataSchema;
      break;
    case "create_incident":
      normalizedIntent = "create_incident";
      schema = IncidentDataSchema;
      break;
    case "create_risk":
      normalizedIntent = "create_risk";
      schema = RiskDataSchema;
      break;
    case "search_document":
      normalizedIntent = "search_document";
      schema = SearchDataSchema;
      break;
    case "update_status":
      normalizedIntent = "update_status";
      schema = UpdateStatusSchema;
      break;
    default:
      return {
        intent: "unknown",
        data: obj.data,
        isValid: false,
        errors: [`Unknown intent: ${obj.intent}`],
      };
  }
  try {
    const validatedData = schema.parse(obj.data);
    return {
      intent: normalizedIntent,
      data: validatedData,
      isValid: true,
    };
  } catch (error) {
    const zodError = error as z.ZodError;
    const errors = zodError.issues.map((e: any) => `${e.path.join(".")}: ${e.message}`);
    return {
      intent: normalizedIntent,
      data: obj.data,
      isValid: false,
      errors,
    };
  }
}

/**
 * Convert relative dates to YYYY-MM-DD format
 */
export function parseDate(dateString: string): string {
  dateString = dateString.toLowerCase().trim();

  const today = new Date();

  if (dateString === "today") {
    return today.toISOString().split("T")[0];
  }

  if (dateString === "tomorrow") {
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  }

  // Check for day of week pattern (e.g., "next friday", "this monday")
  const dayOfWeekMatch = dateString.match(/(this|next)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i);
  if (dayOfWeekMatch) {
    const targetDay = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].indexOf(
      dayOfWeekMatch[2].toLowerCase()
    );
    const currentDay = today.getDay();
    let daysAhead = targetDay - currentDay;

    if (dayOfWeekMatch[1].toLowerCase() === "next") {
      if (daysAhead <= 0) daysAhead += 7;
    } else {
      // "this"
      if (daysAhead < 0) daysAhead += 7;
      if (daysAhead === 0) daysAhead = 7; // If it's today, schedule for next week
    }

    const result = new Date(today);
    result.setDate(result.getDate() + daysAhead);
    return result.toISOString().split("T")[0];
  }

  // Check for relative days (e.g., "+3 days", "-2 days")
  const relativeMatch = dateString.match(/([+-])(\d+)\s*days?/i);
  if (relativeMatch) {
    const days = parseInt(relativeMatch[2]);
    const direction = relativeMatch[1] === "+" ? 1 : -1;
    const result = new Date(today);
    result.setDate(result.getDate() + direction * days);
    return result.toISOString().split("T")[0];
  }

  // Try to parse as ISO date
  try {
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toISOString().split("T")[0];
    }
  } catch {
    // Fall through
  }

  // Default to tomorrow if parsing fails
  console.warn(`Could not parse date: ${dateString}, defaulting to tomorrow`);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
}

/**
 * Normalize frequency to lowercase
 */
export function normalizeFrequency(frequency?: string): "once" | "daily" | "weekly" | "monthly" | undefined {
  if (!frequency) return undefined;
  const normalized = frequency.toLowerCase().trim();
  if (["once", "daily", "weekly", "monthly"].includes(normalized)) {
    return normalized as "once" | "daily" | "weekly" | "monthly";
  }
  return "once";
}

/**
 * Normalize day of week
 */
export function normalizeDay(day?: string): string | undefined {
  if (!day) return undefined;
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const normalized = day.toLowerCase().trim();
  if (days.includes(normalized)) {
    return normalized;
  }
  return undefined;
}
