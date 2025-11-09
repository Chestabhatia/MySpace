import express from "express";
import {
  getProgress,
  updateProgress,
  getStreak,
  getDashboardStats
} from "../controllers/progressController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getProgress);
router.post("/", protect, updateProgress);
router.get("/streak", protect, getStreak);
router.get("/dashboard", protect, getDashboardStats);

export default router;


