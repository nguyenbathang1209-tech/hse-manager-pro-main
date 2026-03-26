import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { execSync } from "child_process";

export const aiRouter = router({
  /**
   * Analyze incident using Ollama AI to generate root cause and corrective actions
   */
  analyzeIncident: protectedProcedure
    .input(
      z.object({
        title: z.string(),
        description: z.string(),
        type: z.string(),
        severity: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const prompt = `
You are an HSE (Health, Safety, Environment) expert. Analyze the following incident and provide:
1. Root cause (using 5-Why method - at least 5 levels)
2. Suggested corrective actions (3-5 specific actions)
3. Risk level assessment

Incident Information:
- Title: ${input.title}
- Description: ${input.description}
- Type: ${input.type}
- Severity: ${input.severity}

Provide response in JSON format:
{
  "root_cause": "string",
  "root_cause_analysis": "detailed 5-why analysis",
  "corrective_actions": ["action1", "action2", "action3"],
  "risk_assessment": "string",
  "recommendations": ["rec1", "rec2"]
}
`;

        // Call Ollama API
        const ollamaResponse = execSync(`ollama run llama3 "${prompt.replace(/"/g, '\\"')}"`, {
          encoding: 'utf8',
          timeout: 30000, // 30 seconds
        });

        // Parse JSON response
        let analysis;
        try {
          // Extract JSON from response
          const jsonMatch = ollamaResponse.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            analysis = JSON.parse(jsonMatch[0]);
          } else {
            throw new Error("No JSON found in response");
          }
        } catch (parseError) {
          // Fallback analysis if parsing fails
          analysis = {
            root_cause: "Unable to analyze - please provide more details",
            root_cause_analysis: "Analysis failed due to parsing error",
            corrective_actions: [
              "Review incident details",
              "Conduct risk assessment",
              "Implement controls",
            ],
            risk_assessment: "Pending detailed analysis",
            recommendations: ["Consult HSE expert", "Review procedures"],
          };
        }

        return analysis;
      } catch (error) {
        console.error("[AI] Analyze incident error:", error);
        throw new Error("Failed to analyze incident");
      }
    }),

  /**
   * Auto-fill incident form from uploaded file content
   */
  autoFillIncident: protectedProcedure
    .input(
      z.object({
        fileContent: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const prompt = `
Extract incident information from the following text and fill the form fields.
Return JSON with these fields:
- title: string
- description: string
- type: "near_miss" | "unsafe_act" | "unsafe_condition" | "incident" | "accident"
- severity: "low" | "medium" | "high" | "critical"
- location: string (optional)
- affectedPersons: number (default 0)
- witnesses: string (optional)

Text content:
${input.fileContent}

Respond with valid JSON only.
`;

        const ollamaResponse = execSync(`ollama run llama3 "${prompt.replace(/"/g, '\\"')}"`, {
          encoding: 'utf8',
          timeout: 30000,
        });

        let extractedData;
        try {
          const jsonMatch = ollamaResponse.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            extractedData = JSON.parse(jsonMatch[0]);
          } else {
            throw new Error("No JSON found in response");
          }
        } catch (parseError) {
          extractedData = {
            title: "Auto-extracted incident",
            description: input.fileContent.substring(0, 500),
            type: "incident",
            severity: "medium",
            location: "",
            affectedPersons: 0,
            witnesses: "",
          };
        }

        return extractedData;
      } catch (error) {
        console.error("[AI] Auto-fill error:", error);
        throw new Error("Failed to auto-fill form");
      }
    }),
});
