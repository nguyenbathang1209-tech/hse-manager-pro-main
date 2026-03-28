import { describe, it, expect } from "vitest";
import { parseIntent } from "./intentParser";

describe("intentParser", () => {
  it("parses complete create_reminder commands", () => {
    const parsed = parseIntent({
      intent: "create_reminder",
      data: {
        title: "Check fire extinguishers",
        description: "Monthly inspection",
        dueDate: "2026-01-01",
        frequency: "monthly",
        day: "monday",
        time: "09:00",
      },
    });

    expect(parsed.isValid).toBe(true);
    expect(parsed.intent).toBe("create_reminder");
    expect(parsed.data.title).toBe("Check fire extinguishers");
  });

  it("rejects unknown intent", () => {
    const parsed = parseIntent({
      intent: "unknown_intent",
      data: { foo: "bar" },
    });

    expect(parsed.isValid).toBe(false);
    expect(parsed.errors?.[0]).toContain("Unknown intent");
  });
});
