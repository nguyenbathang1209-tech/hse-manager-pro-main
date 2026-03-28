import express from "express";
import { getDb } from "../db";
import { actions } from "../../drizzle/schema";
import { checkRole } from "./rbac";
import { eq, or } from "drizzle-orm";

const router = express.Router();

// GET /api/actions - List actions
router.get("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    let query = db.select().from(actions);

    // Employee sees only assigned to them
    if (req.user.role === "employee") {
      query = query.where(eq(actions.assignedTo, req.user.id));
    }
    // Supervisor sees assigned + created by them
    else if (req.user.role === "supervisor") {
      query = query.where(
        or(
          eq(actions.assignedTo, req.user.id),
          eq(actions.assignedBy, req.user.id)
        )
      );
    }
    // Manager sees all

    const result = await query.limit(200);
    return res.json(result);
  } catch (error) {
    console.error("[API] Actions list error:", error);
    return res.status(500).json({ error: "Failed to fetch actions" });
  }
});

// POST /api/actions - Create action (manager, supervisor)
router.post("/", checkRole("manager", "supervisor"), async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    const { title, description, source, sourceId, assignedTo, dueDate, priority } = req.body;

    if (!title || !assignedTo || !dueDate || !priority) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await db.insert(actions).values({
      code: `ACT-${Date.now()}`,
      title,
      description,
      source: source || "other",
      sourceId,
      assignedTo,
      assignedBy: req.user!.id,
      dueDate: new Date(dueDate),
      priority,
      status: "open",
    });

    console.log("[API] Action created:", title);
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Create action error:", error);
    return res.status(500).json({ error: "Failed to create action" });
  }
});

// PATCH /api/actions/:id/update - Update action
router.patch("/:id/update", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    const id = parseInt(req.params.id);
    const action = await db.select().from(actions).where(eq(actions.id, id)).limit(1);

    if (!action[0]) {
      return res.status(404).json({ error: "Action not found" });
    }

    // Employee can only update if assigned to them
    if (req.user.role === "employee" && action[0].assignedTo !== req.user.id) {
      return res.status(403).json({ error: "Access denied" });
    }

    const { status, description } = req.body;
    await db.update(actions).set({ status, description }).where(eq(actions.id, id));

    console.log("[API] Action updated:", id);
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Update action error:", error);
    return res.status(500).json({ error: "Failed to update action" });
  }
});

// PATCH /api/actions/:id/close - Close action (manager only)
router.patch("/:id/close", checkRole("manager"), async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    const id = parseInt(req.params.id);

    const action = await db.select().from(actions).where(eq(actions.id, id)).limit(1);
    if (!action[0]) {
      return res.status(404).json({ error: "Action not found" });
    }

    await db.update(actions).set({ status: "closed" }).where(eq(actions.id, id));

    console.log("[API] Action closed:", id);
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Close action error:", error);
    return res.status(500).json({ error: "Failed to close action" });
  }
});

export default router;
