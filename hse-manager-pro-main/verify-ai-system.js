#!/usr/bin/env node

/**
 * AI Command System Verification Script
 * Checks that all components are properly set up
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = __dirname;

let passed = 0;
let failed = 0;

const checks = [
  {
    name: "Database schema has AI tables",
    test: () => {
      const schema = fs.readFileSync(path.join(rootDir, "drizzle/schema.ts"), "utf-8");
      const hasReminders = schema.includes("export const reminders");
      const hasSOPs = schema.includes("export const sopDocuments");
      const hasLog = schema.includes("export const aiCommandsLog");
      return hasReminders && hasSOPs && hasLog;
    },
  },
  {
    name: "Ollama integration module exists",
    test: () => {
      return fs.existsSync(path.join(rootDir, "server/_core/ollama.ts"));
    },
  },
  {
    name: "Intent parser module exists",
    test: () => {
      return fs.existsSync(path.join(rootDir, "server/_core/intentParser.ts"));
    },
  },
  {
    name: "Action engine module exists",
    test: () => {
      return fs.existsSync(path.join(rootDir, "server/_core/actionEngine.ts"));
    },
  },
  {
    name: "AI router is implemented",
    test: () => {
      const aiRouter = fs.readFileSync(path.join(rootDir, "server/routers/ai.ts"), "utf-8");
      const hasCommand = aiRouter.includes("command: protectedProcedure");
      const hasHealthCheck = aiRouter.includes("healthCheck: protectedProcedure");
      const hasHistory = aiRouter.includes("history: protectedProcedure");
      return hasCommand && hasHealthCheck && hasHistory;
    },
  },
  {
    name: "AI router is registered in routers.ts",
    test: () => {
      const routers = fs.readFileSync(path.join(rootDir, "server/routers.ts"), "utf-8");
      return routers.includes("ai: aiRouter");
    },
  },
  {
    name: "Frontend AI component exists",
    test: () => {
      return fs.existsSync(path.join(rootDir, "client/src/components/AICommandAssistant.tsx"));
    },
  },
  {
    name: "AI component integrated in DashboardLayout",
    test: () => {
      const dashboard = fs.readFileSync(path.join(rootDir, "client/src/components/DashboardLayout.tsx"), "utf-8");
      return dashboard.includes("AICommandAssistant") && dashboard.includes("setIsAIOpen");
    },
  },
  {
    name: "Documentation is complete",
    test: () => {
      return fs.existsSync(path.join(rootDir, "AI_COMMAND_SYSTEM.md"));
    },
  },
];

console.log("\n🚀 AI COMMAND SYSTEM VERIFICATION\n");
console.log("═".repeat(60));

checks.forEach((check, index) => {
  const result = check.test();
  const status = result ? "✅" : "❌";
  const textStatus = result ? "PASS" : "FAIL";

  console.log(`${(index + 1).toString().padStart(2)}. [${textStatus}] ${status} ${check.name}`);

  if (result) {
    passed++;
  } else {
    failed++;
  }
});

console.log("═".repeat(60));
console.log(`\n📊 RESULTS: ${passed}/${checks.length} checks passed\n`);

if (failed === 0) {
  console.log("✅ All checks passed! AI system is ready for testing.\n");
  console.log("🎯 NEXT STEPS:");
  console.log("1. Ensure Ollama is running: ollama serve");
  console.log("2. Pull a model: ollama pull mistral");
  console.log("3. Set DATABASE_URL in .env.local");
  console.log("4. Run migrations: pnpm drizzle-kit generate && pnpm drizzle-kit push");
  console.log("5. Start dev server: pnpm dev");
  console.log("6. Open http://localhost:5173 and click the purple ✨ button");
  console.log("7. Type: 'Remind me to check safety equipment tomorrow'\n");
  process.exit(0);
} else {
  console.log(
    `❌ ${failed} check(s) failed. Please review the implementation.\n`
  );
  process.exit(1);
}
