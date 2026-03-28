/**
 * AI Command Router
 * tRPC procedures for AI command execution
 */

import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { callOllama, testOllamaConnection } from "../_core/ollama";
import { parseIntent, parseDate, normalizeFrequency, normalizeDay } from "../_core/intentParser";
import {
  executeCreateReminder,
  executeCreateSOP,
  executeCreateAction,
  executeCreateIncident,
  executeCreateRisk,
  executeSearchDocument,
  logAICommand,
} from "../_core/actionEngine";
import { TRPCError } from "@trpc/server";

export const aiRouter = router({
  /**
   * Main AI command endpoint
   * Accepts user message, sends to Ollama, parses intent, executes action
   */
  command: protectedProcedure
    .input(
      z.object({
        message: z.string().min(1, "Message is required"),
      })
    )
    .mutation(async ({ input, ctx }: any) => {
      const userId = ctx.user.id;
      const userMessage = input.message;
      const startTime = Date.now();

      try {
        // Step 1: Call Ollama to parse user intent
        console.log(`[AI] Processing user message: "${userMessage}"`);
        
        const ollamaResponse = await callOllama(userMessage);
        const requestJson = JSON.stringify({ message: userMessage });
        const responseJson = JSON.stringify(ollamaResponse);

        // Step 2: Parse and validate intent using raw response as requested
        let parsed;
        try {
          const parsedJson = JSON.parse(ollamaResponse.response);
          parsed = parseIntent(parsedJson);
        } catch (parseError) {
          console.error(`[AI] Failed to parse ollamaResponse.response`, ollamaResponse.response, parseError);
          throw new TRPCError({ code: "PARSE_ERROR", message: "Invalid JSON from Ollama" });
        }

        console.log(`[AI] Parsed Intent:`, JSON.stringify(parsed, null, 2));

        if (!parsed.isValid) {
          throw new TRPCError({
            code: "PARSE_ERROR",
            message: `Invalid command data: ${parsed.errors?.join(", ") || "Unknown error"}`,
          });
        }

        console.log(`[AI] Intent: ${parsed.intent}`);

        // Step 3: Execute action based on intent
        let actionResult;

        switch (parsed.intent) {
          case "create_reminder": {
            // Normalize date for reminders
            const validatedData = {
              ...parsed.data,
              dueDate: parseDate(String(parsed.data.dueDate || "tomorrow")),
              frequency: normalizeFrequency(String(parsed.data.frequency || "once")),
              day: normalizeDay(String(parsed.data.day || "")),
            };
            console.log(`[AI] Executing create_reminder with:`, JSON.stringify(validatedData, null, 2));
            actionResult = await executeCreateReminder(userId, validatedData);
            break;
          }

          case "create_sop":
            actionResult = await executeCreateSOP(userId, parsed.data);
            break;

          case "create_action": {
            const validatedData = {
              ...parsed.data,
              dueDate: parseDate(String(parsed.data.dueDate || "tomorrow")),
            };
            actionResult = await executeCreateAction(userId, validatedData);
            break;
          }

          case "create_incident":
            actionResult = await executeCreateIncident(userId, parsed.data);
            break;

          case "create_risk":
            actionResult = await executeCreateRisk(userId, parsed.data);
            break;

          case "search_document":
            actionResult = await executeSearchDocument(userId, parsed.data);
            break;

          default:
            throw new TRPCError({
              code: "BAD_REQUEST",
              message: `Unsupported intent: ${parsed.intent}`,
            });
        }

        // Step 4: Log command execution
        const executionTime = Date.now() - startTime;
        await logAICommand(userId, userMessage, parsed.intent, requestJson, responseJson, actionResult, executionTime);

        return {
          success: actionResult.success,
          intent: parsed.intent,
          actionType: actionResult.actionType,
          result: {
            ...actionResult.result,
            executionTime,
          },
          message: actionResult.result.message,
          error: actionResult.error,
        };
      } catch (error) {
        const executionTime = Date.now() - startTime;
        console.error("[AI] Error processing command:", error);

        // Log failed command - create a failed result
        const failedResult = {
          success: false,
          actionType: "unknown",
          result: {},
          error: error instanceof Error ? error.message : String(error),
        };

        try {
          await logAICommand(
            userId,
            userMessage,
            "unknown",
            JSON.stringify({ message: userMessage }),
            "",
            failedResult,
            executionTime
          );
        } catch (logError) {
          console.error("Failed to log error:", logError);
        }

        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: error instanceof Error ? error.message : "Failed to process AI command",
        });
      }
    }),

  /**
   * Health check - test Ollama connection
   */
  healthCheck: protectedProcedure.query(async () => {
    const isConnected = await testOllamaConnection();
    return {
      connected: isConnected,
      status: isConnected ? "Ollama is running and ready" : "Ollama is not responding",
    };
  }),

  /**
   * Get AI command history for user
   */
  history: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }: any) => {
      const { getDb } = await import("../db");
      const { aiCommandsLog } = await import("../../drizzle/schema");
      const { eq } = await import("drizzle-orm");

      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const records = await db
        .select()
        .from(aiCommandsLog)
        .where(eq(aiCommandsLog.userId, ctx.user.id))
        .limit(input.limit)
        .offset(input.offset);

      return records;
    }),
});
