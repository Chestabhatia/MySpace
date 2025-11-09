import express from "express";
import {
  processAICommand,
  getAIInsights,
  generateContent
} from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/command", protect, processAICommand);
router.get("/insights", protect, getAIInsights);
router.post("/generate", protect, generateContent);

export default router;



