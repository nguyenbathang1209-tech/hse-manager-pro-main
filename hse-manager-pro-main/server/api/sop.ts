import express from "express";
import { getDb } from "../db";
import { sopDocuments } from "../../drizzle/schema";
import { checkRole } from "./rbac";
import { eq } from "drizzle-orm";

const router = express.Router();

// GET /api/sop - List SOPs (all can view)
router.get("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    const result = await db.select().from(sopDocuments).limit(200);
    return res.json(result);
  } catch (error) {
    console.error("[API] SOP list error:", error);
    return res.status(500).json({ error: "Failed to fetch SOPs" });
  }
});

// POST /api/sop - Create SOP (manager only)
router.post("/", checkRole("manager"), async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    const { title, content, category, department } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await db.insert(sopDocuments).values({
      code: `SOP-${Date.now()}`,
      title,
      content,
      category,
      department,
      status: "draft",
      version: 1,
      createdBy: req.user!.id,
    });

    console.log("[API] SOP created:", title);
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Create SOP error:", error);
    return res.status(500).json({ error: "Failed to create SOP" });
  }
});

// PATCH /api/sop/:id - Update SOP (manager only)
router.patch("/:id", checkRole("manager"), async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    const id = parseInt(req.params.id);
    const sop = await db.select().from(sopDocuments).where(eq(sopDocuments.id, id)).limit(1);

    if (!sop[0]) {
      return res.status(404).json({ error: "SOP not found" });
    }

    const { title, content, status } = req.body;
    await db.update(sopDocuments).set({ title, content, status }).where(eq(sopDocuments.id, id));

    console.log("[API] SOP updated:", id);
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Update SOP error:", error);
    return res.status(500).json({ error: "Failed to update SOP" });
  }
});

export default router;
