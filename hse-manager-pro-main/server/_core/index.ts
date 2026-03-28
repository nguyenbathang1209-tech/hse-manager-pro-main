import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { loadUser } from "./authMiddleware";
import { checkRole, canPerform, PERMISSIONS } from "./rbac";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { upload, formatUploadResponse } from "./fileUpload";
import { getDb, saveAISettings, getAISettings } from "../db";
import { attachments } from "../../drizzle/schema";
import { callOllama, testOllamaConnection } from "./ollama";
import { parseIntent } from "./intentParser";
import {
  executeCreateReminder,
  executeCreateSOP,
  executeCreateAction,
  executeCreateIncident,
  executeCreateRisk,
  executeSearchDocument,
  logAICommand,
} from "./actionEngine";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  
  // Load user from request
  app.use(loadUser);
  
  // Serve static files including uploads
  app.use(express.static("public"));
  
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  
  /**
   * File upload endpoint
   * POST /api/upload
   * Body: FormData with file + moduleType + moduleId
   */
  app.post("/api/upload", upload.single("file"), async (req: any, res: any) => {
    try {
      console.log(`[Upload] 📤 Request received:`, {
        file: req.file?.originalname,
        moduleType: req.body.moduleType,
        moduleId: req.body.moduleId,
        userId: req.user?.id,
      });

      if (!req.file) {
        console.error("[Upload] ❌ No file in request");
        return res.status(400).json({ error: "No file uploaded" });
      }

      const { moduleType, moduleId } = req.body;
      const userId = req.user?.id || 1; // ⚠️ Fallback if auth fails

      if (!moduleType || !moduleId) {
        console.error("[Upload] ❌ Missing params:", { moduleType, moduleId });
        return res.status(400).json({ error: "Missing moduleType or moduleId" });
      }

      // Validate moduleId is number
      const parsedModuleId = parseInt(moduleId);
      if (isNaN(parsedModuleId)) {
        console.error("[Upload] ❌ Invalid moduleId:", moduleId);
        return res.status(400).json({ error: "moduleId must be a number" });
      }

      // Save attachment record to database
      const db = await getDb();
      if (!db) {
        console.error("[Upload] ❌ Database not available");
        return res.status(500).json({ error: "Database not available" });
      }

      const uploadInfo = formatUploadResponse(req.file);
      
      const inserted = await db.insert(attachments).values({
        moduleType: moduleType as any,
        moduleId: parsedModuleId,
        fileName: uploadInfo.fileName,
        filePath: uploadInfo.filePath,
        fileSize: uploadInfo.fileSize,
        mimeType: uploadInfo.mimeType,
        uploadedBy: userId,
        createdAt: uploadInfo.uploadedAt,
      });

      console.log(`[Upload] ✅ File saved to DB:`, {
        fileName: uploadInfo.fileName,
        filePath: uploadInfo.filePath,
        fileSize: uploadInfo.fileSize,
        moduleType,
        moduleId: parsedModuleId,
      });

      return res.json({
        success: true,
        message: "File uploaded successfully",
        file: uploadInfo,
      });
    } catch (error) {
      console.error("[Upload] ❌ Error:", error);
      return res.status(500).json({ 
        error: "File upload failed",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Simple AI health check endpoint
  app.get("/api/ai/health", async (_req, res) => {
    try {
      console.log("[API] GET /api/ai/health - Checking Ollama connection...");
      const isConnected = await testOllamaConnection();
      console.log("[API] GET /api/ai/health - Ollama connected:", isConnected);
      
      return res.json({
        connected: isConnected,
        status: isConnected ? "connected" : "disconnected",
      });
    } catch (error) {
      console.error("[API] GET /api/ai/health - Error:", error);
      return res.json({ 
        connected: false, 
        status: "disconnected",
        error: error instanceof Error ? error.message : "Health check failed"
      });
    }
  });

  // POST health check with custom config
  app.post("/api/ai/health", async (req, res) => {
    try {
      const { provider, baseUrl, apiKey, model } = req.body;
      
      if (provider === "ollama") {
        const response = await fetch(`${baseUrl}/api/tags`, {
          signal: AbortSignal.timeout(5000),
        });
        return res.json({
          connected: response.ok,
          error: response.ok ? undefined : `Status ${response.status}`,
        });
      } else if (provider === "openrouter") {
        const response = await fetch(`${baseUrl}/models`, {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(5000),
        });
        return res.json({
          connected: response.ok,
          error: response.ok ? undefined : `Status ${response.status}`,
        });
      }

      return res.json({ connected: false, error: "Unknown provider" });
    } catch (error) {
      return res.json({
        connected: false,
        error: error instanceof Error ? error.message : "Connection failed",
      });
    }
  });

  // Get AI config from database
  app.get("/api/ai/config", async (_req, res) => {
    try {
      const settings = await getAISettings();
      if (settings) {
        return res.json({
          provider: settings.provider,
          model: settings.model,
          baseUrl: settings.baseUrl,
          apiKey: settings.apiKey ? "***" : undefined,
        });
      }
      return res.json({
        provider: "ollama",
        model: process.env.OLLAMA_MODEL || "qwen2.5-coder:1.5b",
        baseUrl: process.env.OLLAMA_URL || "http://localhost:11434",
      });
    } catch (error) {
      return res.json({
        provider: "ollama",
        model: process.env.OLLAMA_MODEL || "qwen2.5-coder:1.5b",
        baseUrl: process.env.OLLAMA_URL || "http://localhost:11434",
      });
    }
  });

  // Save AI config to database
  app.post("/api/ai/config", async (req, res) => {
    try {
      const { provider, model, baseUrl, apiKey } = req.body;
      console.log("[API] Saving AI config:", { provider, model, baseUrl });
      
      const settings = await saveAISettings({
        provider,
        model,
        baseUrl,
        apiKey: apiKey || null,
      });
      
      return res.json({ success: true, settings });
    } catch (error) {
      console.error("[API] Failed to save config:", error);
      return res.status(400).json({ error: error instanceof Error ? error.message : "Failed to save config" });
    }
  });

  // SOP upload endpoint
  app.post("/api/sop", upload.single("file"), async (req: any, res: any) => {
    try {
      const { title, content, category, department, regulationId } = req.body;
      const db = await getDb();
      if (!db) {
        return res.status(500).json({ error: "Database not available" });
      }

      const filePath = req.file ? formatUploadResponse(req.file).filePath : null;
      
      const code = `SOP-${Date.now()}`;
      await db.insert(require("../../drizzle/schema").sopDocuments).values({
        code,
        title,
        content,
        category,
        department: department || null,
        status: "draft",
        version: 1,
        createdBy: req.user?.id || 1,
        filePath,
      });

      console.log("[SOP] Created:", code);
      return res.json({ success: true, code });
    } catch (error) {
      console.error("[SOP] Error:", error);
      return res.status(500).json({ error: error instanceof Error ? error.message : "Failed to create SOP" });
    }
  });

  // AI command endpoint for direct API call
  app.post("/api/ai/command", async (req, res) => {
    try {
      const { message, userId = 1 } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      console.log(`[AI] /api/ai/command received message: ${message}`);
      const startTime = Date.now();

      // Check Ollama connection first
      const isConnected = await testOllamaConnection();
      if (!isConnected) {
        return res.status(503).json({ 
          error: "Ollama is not running. Please start Ollama on http://localhost:11434",
          success: false
        });
      }

      const ollamaResponse = await callOllama(message);
      console.log("[AI] Ollama response raw:", ollamaResponse.response);

      // Spark requirement: parse JSON from ollamaResponse.response
      let parsedJson;
      try {
        parsedJson = JSON.parse(ollamaResponse.response);
      } catch (error) {
        console.error("[AI] Invalid JSON from Ollama", ollamaResponse.response);
        return res.status(400).json({ error: "Invalid JSON from Ollama", details: String(error) });
      }

      const parsed = parseIntent(parsedJson);
      console.log("[AI] Parsed intent:", parsed);

      if (!parsed.isValid) {
        return res.status(400).json({ error: "Invalid intent data", details: parsed.errors });
      }

      let actionResult;
      switch (parsed.intent) {
        case "create_reminder":
          actionResult = await executeCreateReminder(userId, parsed.data);
          break;
        case "create_sop":
          actionResult = await executeCreateSOP(userId, parsed.data);
          break;
        case "create_action":
          actionResult = await executeCreateAction(userId, parsed.data);
          break;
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
          return res.status(400).json({ error: "Unsupported intent" });
      }

      const executionTime = Date.now() - startTime;
      await logAICommand(
        userId,
        message,
        parsed.intent,
        JSON.stringify({ message }),
        JSON.stringify(ollamaResponse),
        actionResult,
        executionTime
      );

      return res.json({
        success: actionResult.success,
        intent: parsed.intent,
        actionType: actionResult.actionType,
        result: actionResult.result,
        message: actionResult.result.message,
        error: actionResult.error,
      });
    } catch (error) {
      console.error("[AI] /api/ai/command error", error);
      return res.status(500).json({ error: error instanceof Error ? error.message : String(error) });
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  // Mount RBAC-protected API routes
  const incidentsRouter = require("../api/incidents").default;
  const actionsRouter = require("../api/actions").default;
  const sopRouter = require("../api/sop").default;
  const budgetRouter = require("../api/budget").default;
  const legalRouter = require("../api/legal").default;

  app.use("/api/incidents", incidentsRouter);
  app.use("/api/actions", actionsRouter);
  app.use("/api/sop-api", sopRouter);
  app.use("/api/budget", budgetRouter);
  app.use("/api/legal", legalRouter);
  
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
