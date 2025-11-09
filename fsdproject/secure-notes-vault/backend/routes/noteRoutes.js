// backend/routes/noteRoutes.js
import express from "express";
import {
  createNote,
  getNotes,
  getNote,
  updateNote,
  deleteNote,
  toggleFavorite,
  archiveNote,
  unarchiveNote,
  restoreNote,
  permanentDeleteNote,
  getStatistics,
  getCategories,
  getTags,
} from "../controllers/noteController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Note CRUD
router.post("/", protect, createNote);
router.get("/", protect, getNotes);
router.get("/stats", protect, getStatistics);
router.get("/categories", protect, getCategories);
router.get("/tags", protect, getTags);
router.get("/:id", protect, getNote);
router.put("/:id", protect, updateNote);
router.delete("/:id", protect, deleteNote);

// Note Actions
router.patch("/:id/favorite", protect, toggleFavorite);
router.patch("/:id/archive", protect, archiveNote);
router.patch("/:id/unarchive", protect, unarchiveNote);
router.patch("/:id/restore", protect, restoreNote);
router.delete("/:id/permanent", protect, permanentDeleteNote);

export default router;
