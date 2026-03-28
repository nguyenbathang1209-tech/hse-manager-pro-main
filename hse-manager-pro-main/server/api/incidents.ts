import express from "express";
import { getDb } from "../db";
import { incidents } from "../../drizzle/schema";
import { checkRole, canPerform } from "./rbac";
import { eq } from "drizzle-orm";

const router = express.Router();

// GET /api/incidents - List incidents (all can view)
router.get("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    let query = db.select().from(incidents);

    // Employee sees only own incidents
    if (req.user.role === "employee") {
      query = query.where(eq(incidents.reportedBy, req.user.id));
    }
    // Supervisor sees own + team incidents
    else if (req.user.role === "supervisor") {
      const teamIds = [req.user.id];
      // TODO: Get supervised users
    }
    // Manager sees all

    const result = await query.limit(100);
    return res.json(result);
  } catch (error) {
    console.error("[API] Incidents list error:", error);
    return res.status(500).json({ error: "Failed to fetch incidents" });
  }
});

// POST /api/incidents - Create incident (employee, supervisor, manager)
router.post("/", checkRole("manager", "supervisor", "employee"), async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    const { title, description, type, severity, location } = req.body;

    if (!title || !type || !severity) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await db.insert(incidents).values({
      code: `INC-${Date.now()}`,
      title,
      description,
      type,
      severity,
      location,
      reportedBy: req.user!.id,
    });

    console.log("[API] Incident created:", title);
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Create incident error:", error);
    return res.status(500).json({ error: "Failed to create incident" });
  }
});

// PATCH /api/incidents/:id/close - Close incident (manager only)
router.patch("/:id/close", checkRole("manager"), async (req, res) => {
  try {
    const db = await getDb();
    if (!db) {
      return res.status(500).json({ error: "Database not available" });
    }

    const id = parseInt(req.params.id);

    const incident = await db.select().from(incidents).where(eq(incidents.id, id)).limit(1);
    if (!incident[0]) {
      return res.status(404).json({ error: "Incident not found" });
    }

    await db.update(incidents).set({ status: "closed" }).where(eq(incidents.id, id));

    console.log("[API] Incident closed:", id);
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Close incident error:", error);
    return res.status(500).json({ error: "Failed to close incident" });
  }
});

export default router;
