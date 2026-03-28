/**
 * Ollama Integration Module
 * Connects to local Ollama API and generates structured JSON responses
 */

const OLLAMA_BASE_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen2.5-coder:1.5b";

interface OllamaRequest {
  model: string;
  prompt: string;
  stream: boolean;
  format?: "json";
}

interface OllamaResponse {
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_duration?: number;
  eval_duration?: number;
}

/**
 * Call Ollama API with JSON format enforcement
 * Sends a prompt and receives structured JSON response
 */
export async function callOllama(userMessage: string): Promise<{ intent: string; data: Record<string, unknown>; response: string }> {
  const systemPrompt = `You are an HSE (Health, Safety, and Environment) Management Assistant.
Your job is to analyze user requests in English or Vietnamese and convert them to structured JSON commands.

Important rules:
1. You MUST respond with ONLY valid JSON, no other text
2. Do not explain or make comments
3. JSON structure:
{
  "intent": "...",
  "data": {...}
}

Possible intents:
- create_reminder: Schedule a task/reminder
- create_sop: Create a Standard Operating Procedure document
- create_action: Create a corrective/preventive action
- search_document: Search for HSE documents
- create_incident: Report an incident
- create_risk: Register a risk
- update_status: Update status of existing items

For create_reminder:
{
  "intent": "create_reminder",
  "data": {
    "title": "task name",
    "description": "optional details",
    "dueDate": "YYYY-MM-DD or 'today', 'tomorrow'",
    "frequency": "once|daily|weekly|monthly",
    "day": "monday|tuesday|...|friday (only for weekly)",
    "time": "HH:mm (optional)"
  }
}

For create_sop:
{
  "intent": "create_sop",
  "data": {
    "title": "SOP title",
    "content": "detailed procedure steps in markdown",
    "category": "safety|procedure|emergency|other",
    "department": "area/department (optional)"
  }
}

For create_action:
{
  "intent": "create_action",
  "data": {
    "title": "action title",
    "description": "action details",
    "priority": "low|medium|high|critical",
    "dueDate": "YYYY-MM-DD"
  }
}

User message: "${userMessage}"

Extract the intent and relevant data from the user message.`;

  try {
    const request: OllamaRequest = {
      model: OLLAMA_MODEL,
      prompt: systemPrompt,
      stream: false,
      format: "json",
    };

    console.log(`[Ollama] Sending request to ${OLLAMA_BASE_URL}/api/generate`);
    console.log(`[Ollama] Model: ${OLLAMA_MODEL}`);
    console.log(`[Ollama] User message: "${userMessage}"`);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000); // 60s timeout for model inference

    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
      signal: controller.signal,
    });

    clearTimeout(timeout);
    console.log(`[Ollama] Response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Ollama] API error ${response.status}:`, errorText);
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const result = (await response.json()) as OllamaResponse;
    console.log(`[Ollama] Raw Response:`, result.response);

    // Parse JSON from response
    const jsonMatch = result.response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error(`[Ollama] Failed to find JSON in response:`, result.response);
      throw new Error("No valid JSON found in Ollama response");
    }

    const parsedResponse = JSON.parse(jsonMatch[0]);
    console.log(`[Ollama] Parsed Intent:`, parsedResponse.intent);
    console.log(`[Ollama] Parsed Data:`, JSON.stringify(parsedResponse.data, null, 2));

    // Validate response structure
    if (!parsedResponse.intent || typeof parsedResponse.intent !== "string") {
      throw new Error("Invalid response: missing or invalid 'intent' field");
    }

    if (!parsedResponse.data || typeof parsedResponse.data !== "object") {
      throw new Error("Invalid response: missing or invalid 'data' field");
    }

    return {
      intent: parsedResponse.intent,
      data: parsedResponse.data,
      response: result.response,
    };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error("[Ollama] Request timeout (>60s) - Model inference too slow");
      throw new Error("Ollama inference timeout - please try again");
    }
    console.error("[Ollama] Integration error:", error);
    throw new Error(`Failed to communicate with Ollama: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Test Ollama connection with proper timeout
 */
export async function testOllamaConnection(): Promise<boolean> {
  try {
    console.log(`[Ollama] Testing connection to ${OLLAMA_BASE_URL}/api/tags`);
    
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
      }
    });
    
    clearTimeout(timeout);
    console.log(`[Ollama] Response status: ${response.status} ${response.statusText}`);
    
    if (!response.ok) {
      console.error(`❌ Ollama returned ${response.status}: ${response.statusText}`);
      return false;
    }

    const contentType = response.headers.get("content-type");
    console.log(`[Ollama] Content-Type: ${contentType}`);
    
    if (!contentType || !contentType.includes("application/json")) {
      console.error(`❌ Ollama returned non-JSON response: ${contentType}`);
      return false;
    }

    const data = (await response.json()) as { models?: unknown[] };
    console.log(`✅ Ollama connection successful - Models available: ${Array.isArray(data.models) ? data.models.length : 0}`);
    return true;
  } catch (error: any) {
    if (error.name === "AbortError") {
      console.error("❌ Ollama connection timeout (>5s) - Server not responding");
    } else {
      console.error("❌ Ollama connection failed:", error instanceof Error ? error.message : String(error));
    }
    return false;
  }
}
