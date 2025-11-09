import express from "express";
import {
  getPublicThemes,
  getUserThemes,
  createTheme,
  applyTheme,
  deleteTheme
} from "../controllers/themeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/public", getPublicThemes);
router.get("/my-themes", protect, getUserThemes);
router.post("/", protect, createTheme);
router.post("/:id/apply", protect, applyTheme);
router.delete("/:id", protect, deleteTheme);

export default router;


