/**
 * AI Command Assistant Component
 * Real action-executing AI interface for HSE management
 */

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, Send, Sparkles, Bot, CheckCircle2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
// import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface CommandMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  intent?: string;
  success?: boolean;
  actionType?: string;
}

interface AICommandAssistantProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AICommandAssistant({ isOpen, onOpenChange }: AICommandAssistantProps): JSX.Element {
  const [messages, setMessages] = useState<CommandMessage[]>([
    {
      id: "init",
      role: "system",
      content: "Hi! I'm your HSE AI Assistant. You can ask me to create reminders, SOPs, actions, incidents, and more. What can I do for you?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [healthStatus, setHealthStatus] = useState<"connected" | "disconnected" | "checking">("disconnected");

  // Auto-check AI connection on mount and periodically
  useEffect(() => {
    checkAIConnection();
    const interval = setInterval(checkAIConnection, 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkAIConnection = async () => {
    setHealthStatus("checking");
    try {
      console.log("[Health Check] Starting...");
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      const res = await fetch("/api/ai/health", {
        signal: controller.signal,
      });
      clearTimeout(timeout);

      console.log("[Health Check] Response status:", res.status);
      const result = await res.json();
      console.log("[Health Check] Response data:", result);

      if (result.connected) {
        setHealthStatus("connected");
      } else {
        setHealthStatus("disconnected");
      }
    } catch (error: any) {
      console.error("[Health Check] Error:", error);
      setHealthStatus("disconnected");
    }
  };

  const aiCommandMutation = async (payload: { message: string }) => {
    try {
      const res = await fetch("/api/ai/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, userId: 1 }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        const errorMessage: CommandMessage = {
          id: `error-${Date.now()}`,
          role: "system",
          content: `❌ Error: ${errorData.error || "Failed to process command"}`,
          timestamp: new Date(),
          success: false,
        };
        setMessages((prev) => [...prev, errorMessage]);
        toast.error(errorData.error || "Command failed");
        setIsLoading(false);
        return;
      }

      const response = await res.json();
      const message: CommandMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response.message || response.error || "Command executed successfully",
        timestamp: new Date(),
        intent: response.intent,
        success: response.success,
        actionType: response.actionType,
      };
      setMessages((prev) => [...prev, message]);
      if (response.success) {
        toast.success(response.message || "Action completed successfully");
      } else {
        toast.error(response.error || "Command failed");
      }
    } catch (error: any) {
      const errorMessage: CommandMessage = {
        id: `error-${Date.now()}`,
        role: "system",
        content: `❌ Error: ${error.message || "Failed to process command"}`,
        timestamp: new Date(),
        success: false,
      };
      setMessages((prev) => [...prev, errorMessage]);
      toast.error("Failed to process command: " + (error.message || String(error)));
    } finally {
      setIsLoading(false);
    }
  };

  const checkOllamaConnection = async () => {
    setHealthStatus("checking");
    try {
      console.log("[Health Check] Starting...");
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const res = await fetch("/api/ai/health", {
        signal: controller.signal,
      });
      clearTimeout(timeout);

      console.log("[Health Check] Response status:", res.status);
      const result = await res.json();
      console.log("[Health Check] Response data:", result);

      if (result.connected) {
        setHealthStatus("connected");
        toast.success("✅ Ollama is connected and ready");
      } else {
        setHealthStatus("disconnected");
        toast.error("🔴 Ollama is not running on localhost:11434. Start with: ollama serve");
      }
    } catch (error: any) {
      console.error("[Health Check] Error:", error);
      setHealthStatus("disconnected");
      if (error.name === "AbortError") {
        toast.error("🔴 Ollama timeout (>10s). Is it running?");
      } else {
        toast.error("🔴 Unable to reach Ollama on localhost:11434");
      }
    }
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Display messages (filter system messages unless at start)
  const displayMessages = messages.filter((msg, idx) => {
    if (msg.role === "system" && idx > 0) return false;
    return true;
  });

  const handleSendCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInput = input.trim();

    if (!trimmedInput || isLoading) return;

    // Add user message
    const userMessage: CommandMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmedInput,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Send to AI
    aiCommandMutation({ message: trimmedInput });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendCommand(e);
    }
  };

  const getIntentIcon = (intent?: string) => {
    switch (intent) {
      case "create_reminder":
        return "🕐";
      case "create_sop":
        return "📋";
      case "create_action":
        return "✅";
      case "create_incident":
        return "🚨";
      case "create_risk":
        return "⚠️";
      case "search_document":
        return "🔍";
      default:
        return "🤖";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-2xl h-[600px] flex flex-col gap-0 p-0">
        <DialogHeader className="border-b px-6 py-4 rounded-t-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5" />
            HSE AI Command Assistant
          </DialogTitle>
          <DialogDescription className="text-purple-100 text-sm">
            Natural language commands to create reminders, SOPs, actions, and more
          </DialogDescription>
        </DialogHeader>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {displayMessages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  "flex gap-3 animate-in fade-in-50 duration-300",
                  msg.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {msg.role !== "user" && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-lg">
                    {msg.success === false ? (
                      <XCircle className="h-5 w-5 text-red-500" />
                    ) : msg.success === true ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : (
                      <Bot className="h-5 w-5 text-purple-600" />
                    )}
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-xs lg:max-w-md px-4 py-3 rounded-lg",
                    msg.role === "user"
                      ? "bg-blue-600 text-white rounded-br-none"
                      : msg.success === false
                        ? "bg-red-50 text-red-900 border border-red-200"
                        : msg.success === true
                          ? "bg-green-50 text-green-900 border border-green-200"
                          : "bg-purple-50 text-purple-900 border border-purple-200"
                  )}
                >
                  <p className="text-sm font-medium">
                    {msg.intent && msg.role !== "user" ? `${getIntentIcon(msg.intent)} ${msg.intent.replace(/_/g, " ")}` : null}
                  </p>
                  <p className="text-sm mt-1">{msg.content}</p>
                  <p className="text-xs opacity-60 mt-2">{msg.timestamp.toLocaleTimeString()}</p>
                </div>

                {msg.role === "user" && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-lg">
                    👤
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                  <Loader2 className="h-5 w-5 text-purple-600 animate-spin" />
                </div>
                <div className="px-4 py-3 rounded-lg bg-purple-50 border border-purple-200">
                  <p className="text-sm text-purple-900">Processing your command...</p>
                </div>
              </div>
            )}

            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {/* Suggested Commands */}
        {messages.length === 1 && (
          <div className="border-t px-4 py-3 bg-gray-50">
            <p className="text-xs font-semibold text-gray-600 mb-2">Try asking:</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Nhắc tôi báo cáo an toàn mỗi thứ 6",
                "Viết SOP an toàn làm việc trên cao",
                "Tạo hành động: Kiểm tra áo phao ngày mai",
                "Báo cáo sự cố: Bị ngã từ thang cao",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setInput(suggestion);
                    textareaRef.current?.focus();
                  }}
                  className="text-left text-xs p-2 rounded border border-purple-200 hover:bg-purple-50 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t p-4 space-y-3 bg-gray-50 rounded-b-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className={`text-sm font-medium ${
                healthStatus === 'connected' ? 'text-green-600' :
                healthStatus === 'checking' ? 'text-yellow-600' :
                'text-red-600'
              }`}>
                {healthStatus === 'connected' ? '🟢 AI Connected' :
                 healthStatus === 'checking' ? '🟡 Checking...' :
                 '🔴 Disconnected'}
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={checkAIConnection}
              disabled={healthStatus === 'checking'}
              className="text-xs"
            >
              {healthStatus === 'checking' ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  Connecting...
                </>
              ) : (
                'Retry Connection'
              )}
            </Button>
          </div>
          
          <form onSubmit={handleSendCommand} className="flex gap-2">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe what you want to do... (e.g., 'Create reminder to inspect equipment tomorrow')"
              className="resize-none"
              rows={2}
              disabled={isLoading}
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading || !input.trim()}
              className="self-end bg-purple-600 hover:bg-purple-700"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={checkOllamaConnection}
            className="w-full"
            disabled={isLoading || healthStatus === "checking"}
          >
            {healthStatus === "checking" ? (
              <>
                <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                Checking Ollama...
              </>
            ) : healthStatus === "connected" ? (
              <>
                <div className="h-2 w-2 mr-2 bg-green-500 rounded-full" />
                🟢 Ollama Connected
              </>
            ) : (
              <>
                <div className="h-2 w-2 mr-2 bg-red-500 rounded-full" />
                🔴 Kết nối Ollama
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
