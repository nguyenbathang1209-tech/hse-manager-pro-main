/**
 * AI Service - Hỗ trợ Ollama + OpenRouter
 */

export type AIProvider = "ollama" | "openrouter";

export interface AIConfig {
  provider: AIProvider;
  model: string;
  apiKey?: string;
  baseUrl: string;
}

export interface AICommandRequest {
  message: string;
  userId: number;
}

export interface AICommandResponse {
  success: boolean;
  intent: string;
  actionType: string;
  result: Record<string, unknown>;
  message: string;
  error?: string;
}

// Default configs
const DEFAULT_OLLAMA_CONFIG: AIConfig = {
  provider: "ollama",
  model: "qwen2.5-coder:1.5b",
  baseUrl: "http://localhost:11434",
};

const DEFAULT_OPENROUTER_CONFIG: AIConfig = {
  provider: "openrouter",
  model: "qwen/qwen-2.5-coder-32b-instruct",
  baseUrl: "https://openrouter.ai/api/v1",
};

// Get current config from DB or localStorage
export async function getAIConfig(): Promise<AIConfig> {
  try {
    const res = await fetch("/api/ai/config");
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.error("[AIService] Failed to fetch config:", error);
  }
  return DEFAULT_OLLAMA_CONFIG;
}

// Save AI config
export async function saveAIConfig(config: AIConfig): Promise<boolean> {
  try {
    const res = await fetch("/api/ai/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    return res.ok;
  } catch (error) {
    console.error("[AIService] Failed to save config:", error);
    return false;
  }
}

// Test AI connection
export async function testAIConnection(config: AIConfig): Promise<{ connected: boolean; error?: string }> {
  try {
    const res = await fetch("/api/ai/health", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    const result = await res.json();
    return result;
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : "Connection failed",
    };
  }
}

// Send command to AI
export async function sendAICommand(message: string, userId: number = 1): Promise<AICommandResponse> {
  try {
    const res = await fetch("/api/ai/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, userId }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      return {
        success: false,
        intent: "unknown",
        actionType: "unknown",
        result: {},
        message: errorData.error || "Command failed",
        error: errorData.error,
      };
    }

    return await res.json();
  } catch (error) {
    return {
      success: false,
      intent: "unknown",
      actionType: "unknown",
      result: {},
      message: error instanceof Error ? error.message : "Failed to process command",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
