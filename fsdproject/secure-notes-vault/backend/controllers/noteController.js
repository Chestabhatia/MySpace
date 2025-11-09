// backend/controllers/noteController.js
import Note from "../models/Note.js";
import { encryptContent, decryptContent } from "../utils/encrypt.js";

// Create Note
export const createNote = async (req, res) => {
  try {
    const { title, content, category, tags, color, isEncrypted } = req.body;
    
    let finalContent = content;
    if (isEncrypted && content) {
      finalContent = encryptContent(content, process.env.JWT_SECRET);
    }

    const note = new Note({
      user: req.user.id,
      title,
      content: finalContent,
      category: category || "General",
      tags: tags || [],
      color: color || "#ffffff",
      isEncrypted: isEncrypted || false,
    });
    await note.save();
    res.status(201).json({ message: "Note created successfully", note });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Notes for Logged-in User
export const getNotes = async (req, res) => {
  try {
    const { category, tag, search, favorite, archived, deleted } = req.query;
    const query = { user: req.user.id, isDeleted: deleted === "true" ? true : false };

    if (category) query.category = category;
    if (tag) query.tags = { $in: [tag] };
    if (favorite === "true") query.isFavorite = true;
    if (archived === "true") query.isArchived = true;
    if (archived === "false") query.isArchived = false;

    let notes = await Note.find(query).sort({ updatedAt: -1 });

    // Search in title and content
    if (search) {
      const searchRegex = new RegExp(search, "i");
      notes = notes.filter(note => 
        searchRegex.test(note.title) || 
        (note.isEncrypted ? false : searchRegex.test(note.content))
      );
    }

    // Decrypt encrypted notes
    notes = notes.map(note => {
      const noteObj = note.toObject();
      if (noteObj.isEncrypted && noteObj.content) {
        try {
          noteObj.content = decryptContent(noteObj.content, process.env.JWT_SECRET);
        } catch (error) {
          noteObj.content = "[Encrypted - Decryption failed]";
        }
      }
      return noteObj;
    });

    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Note
export const getNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: "Note not found" });

    const noteObj = note.toObject();
    if (noteObj.isEncrypted && noteObj.content) {
      try {
        noteObj.content = decryptContent(noteObj.content, process.env.JWT_SECRET);
      } catch (error) {
        noteObj.content = "[Encrypted - Decryption failed]";
      }
    }

    res.status(200).json(noteObj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Note
export const updateNote = async (req, res) => {
  try {
    const { title, content, category, tags, color, isEncrypted, isFavorite } = req.body;
    const updateData = {};

    if (title !== undefined) updateData.title = title;
    if (category !== undefined) updateData.category = category;
    if (tags !== undefined) updateData.tags = tags;
    if (color !== undefined) updateData.color = color;
    if (isFavorite !== undefined) updateData.isFavorite = isFavorite;
    if (isEncrypted !== undefined) updateData.isEncrypted = isEncrypted;

    if (content !== undefined) {
      updateData.content = isEncrypted 
        ? encryptContent(content, process.env.JWT_SECRET)
        : content;
    }

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updateData,
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });

    const noteObj = note.toObject();
    if (noteObj.isEncrypted && noteObj.content) {
      try {
        noteObj.content = decryptContent(noteObj.content, process.env.JWT_SECRET);
      } catch (error) {
        noteObj.content = "[Encrypted - Decryption failed]";
      }
    }

    res.json({ message: "Note updated successfully", note: noteObj });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Toggle Favorite
export const toggleFavorite = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: "Note not found" });
    
    note.isFavorite = !note.isFavorite;
    await note.save();
    res.json({ message: "Note favorite status updated", note });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Archive Note
export const archiveNote = async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isArchived: true },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note archived successfully", note });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Unarchive Note
export const unarchiveNote = async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isArchived: false },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note unarchived successfully", note });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Note (Soft Delete)
export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Restore Note
export const restoreNote = async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note restored successfully", note });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Permanently Delete Note
export const permanentDeleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note permanently deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Statistics
export const getStatistics = async (req, res) => {
  try {
    const userId = req.user.id;
    const totalNotes = await Note.countDocuments({ user: userId, isDeleted: false });
    const favoriteNotes = await Note.countDocuments({ user: userId, isFavorite: true, isDeleted: false });
    const archivedNotes = await Note.countDocuments({ user: userId, isArchived: true, isDeleted: false });
    const deletedNotes = await Note.countDocuments({ user: userId, isDeleted: true });
    
    // Get notes by category
    const categoryStats = await Note.aggregate([
      { $match: { user: userId, isDeleted: false } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentNotes = await Note.countDocuments({
      user: userId,
      createdAt: { $gte: sevenDaysAgo },
      isDeleted: false
    });

    res.json({
      totalNotes,
      favoriteNotes,
      archivedNotes,
      deletedNotes,
      categoryStats,
      recentNotes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Categories
export const getCategories = async (req, res) => {
  try {
    const categories = await Note.distinct("category", {
      user: req.user.id,
      isDeleted: false,
    });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Tags
export const getTags = async (req, res) => {
  try {
    const notes = await Note.find({
      user: req.user.id,
      isDeleted: false,
      tags: { $exists: true, $ne: [] }
    });
    const allTags = notes.flatMap(note => note.tags);
    const uniqueTags = [...new Set(allTags)];
    res.json(uniqueTags);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
