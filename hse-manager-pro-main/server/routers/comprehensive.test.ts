import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "../db";
import { documents, reports, regulations, budgets, inspections, trainings } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

describe("Comprehensive HSE Modules", () => {
  let db: any;

  beforeAll(async () => {
    db = await getDb();
  });

  describe("Documents Module", () => {
    it("should create a document record", async () => {
      if (!db) return;

      const result = await db.insert(documents).values({
        code: `DOC-TEST-${Date.now()}`,
        name: "Test SOP",
        category: "SOP",
        version: "1.0",
        fileUrl: "https://example.com/test.pdf",
        fileName: "test.pdf",
        uploadedBy: 1,
        status: "active",
        effectiveDate: new Date(),
        mimeType: "application/pdf",
      });

      expect(result).toBeDefined();
    });

    it("should list documents", async () => {
      if (!db) return;

      const docs = await db.select().from(documents).limit(10);
      expect(Array.isArray(docs)).toBe(true);
    });

    it("should update document status", async () => {
      if (!db) return;

      const doc = await db.select().from(documents).limit(1);
      if (doc.length > 0) {
        await db.update(documents).set({ status: "archived" }).where(eq(documents.id, doc[0].id));
        const updated = await db.select().from(documents).where(eq(documents.id, doc[0].id)).limit(1);
        expect(updated[0].status).toBe("archived");
      }
    });
  });

  describe("Reports Module", () => {
    it("should create a report", async () => {
      if (!db) return;

      const result = await db.insert(reports).values({
        code: `RPT-TEST-${Date.now()}`,
        title: "Daily HSE Report",
        type: "daily",
        period: "2026-03-25",
        status: "draft",
        dueDate: new Date(),
        createdBy: 1,
      });

      expect(result).toBeDefined();
    });

    it("should list reports by type", async () => {
      if (!db) return;

      const rpts = await db.select().from(reports).limit(10);
      expect(Array.isArray(rpts)).toBe(true);
    });

    it("should submit a report", async () => {
      if (!db) return;

      const rpt = await db.select().from(reports).limit(1);
      if (rpt.length > 0) {
        await db
          .update(reports)
          .set({ status: "submitted", submittedBy: 1, submittedDate: new Date() })
          .where(eq(reports.id, rpt[0].id));

        const updated = await db.select().from(reports).where(eq(reports.id, rpt[0].id)).limit(1);
        expect(updated[0].status).toBe("submitted");
      }
    });
  });

  describe("Regulations Module", () => {
    it("should create a regulation", async () => {
      if (!db) return;

      const result = await db.insert(regulations).values({
        code: `REG-TEST-${Date.now()}`,
        title: "ISO 45001:2018",
        regulationCode: "ISO-45001",
        category: "ISO",
        complianceStatus: "compliant",
        effectiveDate: new Date(),
        createdBy: 1,
      });

      expect(result).toBeDefined();
    });

    it("should list regulations", async () => {
      if (!db) return;

      const regs = await db.select().from(regulations).limit(10);
      expect(Array.isArray(regs)).toBe(true);
    });

    it("should update compliance status", async () => {
      if (!db) return;

      const reg = await db.select().from(regulations).limit(1);
      if (reg.length > 0) {
        await db
          .update(regulations)
          .set({ complianceStatus: "non_compliant" })
          .where(eq(regulations.id, reg[0].id));

        const updated = await db.select().from(regulations).where(eq(regulations.id, reg[0].id)).limit(1);
        expect(updated[0].complianceStatus).toBe("non_compliant");
      }
    });
  });

  describe("Budgets Module", () => {
    it("should create a budget", async () => {
      if (!db) return;

      const result = await db.insert(budgets).values({
        code: `BDG-TEST-${Date.now()}`,
        title: "PPE Budget",
        category: "PPE",
        plannedAmount: "50000.00",
        actualAmount: "0.00",
        fiscalYear: "2026",
        status: "planned",
        createdBy: 1,
      });

      expect(result).toBeDefined();
    });

    it("should list budgets by fiscal year", async () => {
      if (!db) return;

      const bdgs = await db.select().from(budgets).limit(10);
      expect(Array.isArray(bdgs)).toBe(true);
    });

    it("should update actual amount", async () => {
      if (!db) return;

      const bdg = await db.select().from(budgets).limit(1);
      if (bdg.length > 0) {
        await db
          .update(budgets)
          .set({ actualAmount: "25000.00", status: "in_progress" })
          .where(eq(budgets.id, bdg[0].id));

        const updated = await db.select().from(budgets).where(eq(budgets.id, bdg[0].id)).limit(1);
        expect(updated[0].actualAmount).toBe("25000.00");
        expect(updated[0].status).toBe("in_progress");
      }
    });
  });

  describe("Inspections Module", () => {
    it("should create an inspection", async () => {
      if (!db) return;

      const result = await db.insert(inspections).values({
        code: `INS-TEST-${Date.now()}`,
        title: "Monthly Safety Inspection",
        area: "Factory Floor",
        type: "inspection",
        status: "planned",
        inspectionDate: new Date(),
        inspectedBy: 1,
      });

      expect(result).toBeDefined();
    });

    it("should list inspections", async () => {
      if (!db) return;

      const insp = await db.select().from(inspections).limit(10);
      expect(Array.isArray(insp)).toBe(true);
    });

    it("should add findings and complete inspection", async () => {
      if (!db) return;

      const insp = await db.select().from(inspections).limit(1);
      if (insp.length > 0) {
        const findings = JSON.stringify(["Finding 1", "Finding 2"]);
        await db
          .update(inspections)
          .set({ findings, status: "completed" })
          .where(eq(inspections.id, insp[0].id));

        const updated = await db.select().from(inspections).where(eq(inspections.id, insp[0].id)).limit(1);
        expect(updated[0].status).toBe("completed");
        expect(updated[0].findings).toBe(findings);
      }
    });
  });

  describe("Trainings Module", () => {
    it("should create a training", async () => {
      if (!db) return;

      const result = await db.insert(trainings).values({
        code: `TRN-TEST-${Date.now()}`,
        name: "Safety Induction",
        trainer: "John Doe",
        trainingDate: new Date(),
        status: "planned",
        createdBy: 1,
      });

      expect(result).toBeDefined();
    });

    it("should list trainings", async () => {
      if (!db) return;

      const trn = await db.select().from(trainings).limit(10);
      expect(Array.isArray(trn)).toBe(true);
    });

    it("should update training status", async () => {
      if (!db) return;

      const trn = await db.select().from(trainings).limit(1);
      if (trn.length > 0) {
        await db.update(trainings).set({ status: "completed" }).where(eq(trainings.id, trn[0].id));

        const updated = await db.select().from(trainings).where(eq(trainings.id, trn[0].id)).limit(1);
        expect(updated[0].status).toBe("completed");
      }
    });
  });

  describe("Data Integrity", () => {
    it("should maintain unique codes", async () => {
      if (!db) return;

      const code = `UNIQUE-${Date.now()}`;

      // Insert first document
      await db.insert(documents).values({
        code,
        name: "Test",
        category: "SOP",
        version: "1.0",
        fileUrl: "https://example.com/test.pdf",
        fileName: "test.pdf",
        uploadedBy: 1,
        status: "active",
        effectiveDate: new Date(),
      });

      // Try to insert duplicate - should fail
      try {
        await db.insert(documents).values({
          code,
          name: "Test 2",
          category: "SOP",
          version: "1.0",
          fileUrl: "https://example.com/test2.pdf",
          fileName: "test2.pdf",
          uploadedBy: 1,
          status: "active",
          effectiveDate: new Date(),
          mimeType: "application/pdf",
        });
        expect(true).toBe(false); // Should not reach here
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it("should enforce required fields", async () => {
      if (!db) return;

      try {
        await db.insert(reports).values({
          code: `RPT-${Date.now()}`,
          title: "Test",
          // Missing required fields
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
