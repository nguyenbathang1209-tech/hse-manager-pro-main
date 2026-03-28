import express from "express";
import { checkRole } from "./rbac";

const router = express.Router();

// GET /api/budget - View budgets (manager only)
router.get("/", checkRole("manager"), async (req, res) => {
  try {
    // TODO: Implement budget list from database
    return res.json([]);
  } catch (error) {
    console.error("[API] Budget list error:", error);
    return res.status(500).json({ error: "Failed to fetch budgets" });
  }
});

// POST /api/budget - Create budget (manager only)
router.post("/", checkRole("manager"), async (req, res) => {
  try {
    // TODO: Implement budget creation
    console.log("[API] Budget created");
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Create budget error:", error);
    return res.status(500).json({ error: "Failed to create budget" });
  }
});

export default router;
