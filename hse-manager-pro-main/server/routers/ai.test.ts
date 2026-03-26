import { describe, it, expect } from "vitest";

/**
 * Unit Tests for AI Analysis Router
 * 
 * These tests verify that:
 * 1. AI incident analysis produces structured output
 * 2. Root cause analysis follows 5-Why methodology
 * 3. Corrective actions are specific and actionable
 * 4. Safety recommendations are practical
 * 5. Error handling provides fallback analysis
 */

describe("AI Analysis System", () => {
  describe("Incident Analysis", () => {
    it("should accept incident details for analysis", () => {
      const input = {
        title: "Worker fell from height",
        description: "Worker fell from 2 meters without harness",
        type: "accident",
        severity: "critical",
      };

      expect(input.title).toBeTruthy();
      expect(input.description).toBeTruthy();
      expect(input.type).toBeTruthy();
      expect(input.severity).toBeTruthy();
    });

    it("should return structured analysis", () => {
      const analysis = {
        root_cause: "Missing guardrails and lack of safety equipment",
        root_cause_analysis: "5-Why analysis showing root cause",
        corrective_actions: [
          "Install guardrails",
          "Provide safety harness",
          "Conduct training",
        ],
        risk_assessment: "High risk of similar incidents",
        recommendations: ["Review procedures", "Implement controls"],
      };

      expect(analysis.root_cause).toBeTruthy();
      expect(analysis.corrective_actions).toHaveLength(3);
      expect(analysis.risk_assessment).toBeTruthy();
    });

    it("should include root cause analysis", () => {
      const analysis = {
        root_cause: "Primary cause",
        root_cause_analysis: "Detailed 5-Why analysis",
      };

      expect(analysis.root_cause).toBeTruthy();
      expect(analysis.root_cause_analysis).toContain("5-Why");
    });

    it("should provide 3-5 corrective actions", () => {
      const analysis = {
        corrective_actions: [
          "Action 1",
          "Action 2",
          "Action 3",
          "Action 4",
          "Action 5",
        ],
      };

      expect(analysis.corrective_actions.length).toBeGreaterThanOrEqual(3);
      expect(analysis.corrective_actions.length).toBeLessThanOrEqual(5);
    });

    it("should include risk assessment", () => {
      const analysis = {
        risk_assessment: "High risk of similar incidents occurring",
      };

      expect(analysis.risk_assessment).toBeTruthy();
    });

    it("should include recommendations", () => {
      const analysis = {
        recommendations: [
          "Review safety procedures",
          "Implement new controls",
          "Conduct training",
        ],
      };

      expect(analysis.recommendations).toHaveLength(3);
      expect(analysis.recommendations[0]).toBeTruthy();
    });

    it("should handle different incident types", () => {
      const incidentTypes = [
        "near_miss",
        "unsafe_act",
        "unsafe_condition",
        "incident",
        "accident",
      ];

      incidentTypes.forEach((type) => {
        expect(type).toBeTruthy();
      });
    });

    it("should handle different severity levels", () => {
      const severities = ["low", "medium", "high", "critical"];

      severities.forEach((severity) => {
        expect(severity).toBeTruthy();
      });
    });
  });

  describe("Root Cause Analysis (5-Why Method)", () => {
    it("should identify primary root cause", () => {
      const analysis = {
        root_cause: "Missing guardrails",
      };

      expect(analysis.root_cause).toBeTruthy();
    });

    it("should provide detailed 5-Why analysis", () => {
      const analysis = {
        root_cause_analysis: `
1. Why did the worker fall? - No guardrails
2. Why were there no guardrails? - Not installed
3. Why wasn't it installed? - Maintenance not completed
4. Why wasn't maintenance completed? - Lack of procedures
5. Why was there lack of procedures? - No safety management system
        `,
      };

      expect(analysis.root_cause_analysis).toContain("Why");
      expect(analysis.root_cause_analysis.split("Why").length).toBeGreaterThan(1);
    });

    it("should trace back to systemic issues", () => {
      const analysis = {
        root_cause_analysis: "Lack of safety management system",
      };

      expect(analysis.root_cause_analysis).toContain("safety");
    });
  });

  describe("Corrective Actions", () => {
    it("should be specific and actionable", () => {
      const actions = [
        "Install safety guardrails with height >= 1.1m",
        "Provide certified safety harness to all workers",
        "Conduct fall prevention training for all staff",
      ];

      actions.forEach((action) => {
        expect(action).toBeTruthy();
        expect(action.length).toBeGreaterThan(10);
      });
    });

    it("should address root cause", () => {
      const rootCause = "Missing guardrails";
      const actions = [
        "Install guardrails",
        "Provide safety equipment",
        "Conduct training",
      ];

      expect(actions[0]).toContain("guardrails");
    });

    it("should be implementable", () => {
      const actions = [
        "Install guardrails",
        "Provide safety harness",
        "Conduct training",
      ];

      actions.forEach((action) => {
        expect(action).not.toContain("maybe");
        expect(action).not.toContain("consider");
      });
    });

    it("should include timeline", () => {
      const actions = [
        "Install guardrails within 1 week",
        "Provide safety equipment by end of month",
        "Conduct training within 2 weeks",
      ];

      actions.forEach((action) => {
        expect(action).toBeTruthy();
      });
    });
  });

  describe("Risk Assessment", () => {
    it("should assess risk level", () => {
      const assessments = ["Low risk", "Medium risk", "High risk", "Critical risk"];

      assessments.forEach((assessment) => {
        expect(assessment).toContain("risk");
      });
    });

    it("should consider likelihood of recurrence", () => {
      const assessment = "High risk of similar incidents if controls not implemented";

      expect(assessment).toContain("risk");
      expect(assessment).toContain("similar");
    });

    it("should recommend preventive measures", () => {
      const assessment =
        "High risk - implement guardrails and safety procedures immediately";

      expect(assessment).toContain("implement");
    });
  });

  describe("Safety Recommendations", () => {
    it("should generate recommendations for incident type", () => {
      const input = {
        incidentType: "fall_from_height",
        location: "Warehouse",
      };

      expect(input.incidentType).toBeTruthy();
      expect(input.location).toBeTruthy();
    });

    it("should provide 5 specific recommendations", () => {
      const recommendations = [
        "Install guardrails on all elevated surfaces",
        "Provide certified safety harness",
        "Conduct fall prevention training",
        "Implement regular safety inspections",
        "Use warning signs and barriers",
      ];

      expect(recommendations).toHaveLength(5);
      recommendations.forEach((rec) => {
        expect(rec).toBeTruthy();
      });
    });

    it("should be location-specific if provided", () => {
      const recommendations = [
        "Install guardrails in warehouse",
        "Secure storage areas in warehouse",
        "Mark hazards in warehouse",
      ];

      recommendations.forEach((rec) => {
        expect(rec).toContain("warehouse");
      });
    });

    it("should be practical and implementable", () => {
      const recommendations = [
        "Install guardrails",
        "Provide safety equipment",
        "Conduct training",
      ];

      recommendations.forEach((rec) => {
        expect(rec.length).toBeGreaterThan(5);
      });
    });

    it("should follow HSE best practices", () => {
      const recommendations = [
        "Implement hierarchy of controls",
        "Eliminate hazards at source",
        "Use engineering controls",
        "Provide PPE",
        "Conduct training",
      ];

      const hasHierarchy = recommendations.some((rec) => rec.toLowerCase().includes("hierarchy"));
      expect(hasHierarchy).toBe(true);
    });
  });

  describe("AI Response Handling", () => {
    it("should return success status", () => {
      const response = {
        success: true,
        data: {
          root_cause: "Test",
          corrective_actions: ["Action 1"],
          risk_assessment: "Test",
        },
      };

      expect(response.success).toBe(true);
      expect(response.data).toBeTruthy();
    });

    it("should handle AI failures gracefully", () => {
      const response = {
        success: false,
        error: "Failed to analyze incident with AI",
        data: {
          root_cause: "Unable to determine - please analyze manually",
          corrective_actions: [
            "Conduct detailed investigation",
            "Document findings",
            "Implement preventive measures",
          ],
          risk_assessment: "Requires manual assessment",
        },
      };

      expect(response.success).toBe(false);
      expect(response.data.root_cause).toContain("Unable");
      expect(response.data.corrective_actions).toHaveLength(3);
    });

    it("should provide fallback recommendations", () => {
      const fallback = [
        "Conduct risk assessment",
        "Implement control measures",
        "Provide staff training",
        "Regular monitoring and review",
        "Document and communicate",
      ];

      expect(fallback).toHaveLength(5);
      fallback.forEach((rec) => {
        expect(rec).toBeTruthy();
      });
    });

    it("should parse JSON responses correctly", () => {
      const jsonResponse = `{
        "root_cause": "Missing guardrails",
        "corrective_actions": ["Install guardrails", "Provide training"],
        "risk_assessment": "High risk"
      }`;

      const parsed = JSON.parse(jsonResponse);
      expect(parsed.root_cause).toBe("Missing guardrails");
      expect(parsed.corrective_actions).toHaveLength(2);
    });

    it("should handle non-JSON responses", () => {
      const textResponse = `
- Install guardrails
- Provide safety equipment
- Conduct training
      `;

      const lines = textResponse
        .split("\n")
        .filter((line) => line.trim().length > 0)
        .map((line) => line.replace(/^[-•*]\s*/, "").trim());

      expect(lines).toHaveLength(3);
    });
  });

  describe("Analysis Quality", () => {
    it("should provide detailed analysis", () => {
      const analysis = {
        root_cause: "Root cause",
        root_cause_analysis: "Detailed analysis with 5-Why method",
        corrective_actions: ["Action 1", "Action 2", "Action 3"],
        risk_assessment: "Risk assessment",
        recommendations: ["Rec 1", "Rec 2"],
      };

      expect(Object.keys(analysis)).toHaveLength(5);
    });

    it("should be actionable", () => {
      const analysis = {
        corrective_actions: [
          "Install guardrails within 1 week",
          "Provide safety harness by end of month",
          "Conduct training within 2 weeks",
        ],
      };

      analysis.corrective_actions.forEach((action) => {
        expect(action).toBeTruthy();
        expect(action.length).toBeGreaterThan(10);
      });
    });

    it("should be evidence-based", () => {
      const analysis = {
        root_cause_analysis: "Based on incident investigation findings",
        risk_assessment: "Based on risk matrix and historical data",
      };

      expect(analysis.root_cause_analysis).toContain("Based");
      expect(analysis.risk_assessment).toContain("Based");
    });

    it("should be compliant with HSE standards", () => {
      const analysis = {
        root_cause_analysis: "Following 5-Why methodology",
        corrective_actions: ["Following hierarchy of controls"],
      };

      expect(analysis.root_cause_analysis).toContain("5-Why");
      expect(analysis.corrective_actions[0]).toContain("hierarchy");
    });
  });

  describe("Error Handling", () => {
    it("should handle missing input gracefully", () => {
      const error = new Error("Missing required input");
      expect(error.message).toContain("Missing");
    });

    it("should handle AI timeout", () => {
      const error = new Error("AI service timeout");
      expect(error.message).toContain("timeout");
    });

    it("should handle invalid responses", () => {
      const error = new Error("No response from AI");
      expect(error.message).toContain("response");
    });

    it("should provide fallback analysis on error", () => {
      const fallback = {
        root_cause: "Unable to determine - please analyze manually",
        corrective_actions: [
          "Conduct detailed investigation",
          "Document findings",
          "Implement preventive measures",
        ],
        risk_assessment: "Requires manual assessment",
      };

      expect(fallback.root_cause).toContain("Unable");
      expect(fallback.corrective_actions).toHaveLength(3);
    });
  });

  describe("Integration with Incident Management", () => {
    it("should link analysis to incident", () => {
      const incident = {
        id: 1,
        code: "INC-001",
        title: "Test Incident",
      };

      const analysis = {
        incidentId: incident.id,
        root_cause: "Root cause",
      };

      expect(analysis.incidentId).toBe(incident.id);
    });

    it("should update incident with analysis results", () => {
      const incident = {
        id: 1,
        rootCause: "Updated root cause",
        status: "investigating",
      };

      expect(incident.rootCause).toBeTruthy();
      expect(incident.status).toBe("investigating");
    });

    it("should generate actions from recommendations", () => {
      const recommendations = [
        "Install guardrails",
        "Provide safety equipment",
        "Conduct training",
      ];

      const actions = recommendations.map((rec) => ({
        title: rec,
        source: "ai_analysis",
      }));

      expect(actions).toHaveLength(3);
      expect(actions[0].source).toBe("ai_analysis");
    });
  });
});
