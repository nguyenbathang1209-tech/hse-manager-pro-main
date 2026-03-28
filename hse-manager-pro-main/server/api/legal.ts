import express from "express";
import { checkRole } from "./rbac";

const router = express.Router();

// GET /api/legal - View legal (manager only)
router.get("/", checkRole("manager"), async (req, res) => {
  try {
    // TODO: Implement legal list from database
    return res.json([]);
  } catch (error) {
    console.error("[API] Legal list error:", error);
    return res.status(500).json({ error: "Failed to fetch legal" });
  }
});

// POST /api/legal - Create legal (manager only)
router.post("/", checkRole("manager"), async (req, res) => {
  try {
    // TODO: Implement legal creation
    console.log("[API] Legal created");
    return res.json({ success: true });
  } catch (error) {
    console.error("[API] Create legal error:", error);
    return res.status(500).json({ error: "Failed to create legal" });
  }
});

export default router;
