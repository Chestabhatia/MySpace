import express from "express";
import { getPreferences, updatePreferences } from "../controllers/preferencesController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getPreferences);
router.put("/", protect, updatePreferences);

export default router;


