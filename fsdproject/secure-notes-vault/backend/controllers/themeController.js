import Theme from "../models/Theme.js";
import User from "../models/User.js";

export const getPublicThemes = async (req, res) => {
  try {
    const themes = await Theme.find({ isPublic: true })
      .sort({ downloads: -1, createdAt: -1 })
      .select("-__v");
    res.json(themes);
  } catch (error) {
    console.error("Get public themes error:", error);
    res.status(500).json({ message: "Failed to fetch themes" });
  }
};

export const getUserThemes = async (req, res) => {
  try {
    const themes = await Theme.find({ creator: req.user._id })
      .sort({ createdAt: -1 })
      .select("-__v");
    res.json(themes);
  } catch (error) {
    console.error("Get user themes error:", error);
    res.status(500).json({ message: "Failed to fetch themes" });
  }
};

export const createTheme = async (req, res) => {
  try {
    const { name, colors, backgroundImage, fontFamily, description, isPublic } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Theme name is required" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const theme = new Theme({
      name: name.trim(),
      creator: req.user._id,
      creatorName: user.username,
      colors: colors || {},
      backgroundImage: backgroundImage || "",
      fontFamily: fontFamily || "Arial, sans-serif",
      description: description || "",
      isPublic: isPublic || false
    });

    await theme.save();
    res.status(201).json(theme);
  } catch (error) {
    console.error("Create theme error:", error);
    res.status(500).json({ message: "Failed to create theme" });
  }
};

export const applyTheme = async (req, res) => {
  try {
    const { id } = req.params;
    const theme = await Theme.findById(id);
    
    if (!theme) {
      return res.status(404).json({ message: "Theme not found" });
    }

    if (!theme.isPublic && theme.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You don't have access to this theme" });
    }

    // Update theme downloads if public
    if (theme.isPublic) {
      theme.downloads += 1;
      await theme.save();
    }

    // Apply theme to user preferences
    const user = await User.findById(req.user.id);
    if (user) {
      user.preferences.backgroundColor = theme.colors.background || user.preferences.backgroundColor;
      user.preferences.backgroundImage = theme.backgroundImage || user.preferences.backgroundImage;
      user.preferences.fontFamily = theme.fontFamily || user.preferences.fontFamily;
      await user.save();
    }

    res.json({ message: "Theme applied successfully", theme });
  } catch (error) {
    console.error("Apply theme error:", error);
    res.status(500).json({ message: "Failed to apply theme" });
  }
};

export const deleteTheme = async (req, res) => {
  try {
    const { id } = req.params;
    const theme = await Theme.findOne({ _id: id, creator: req.user._id });
    
    if (!theme) {
      return res.status(404).json({ message: "Theme not found" });
    }

    await Theme.findByIdAndDelete(id);
    res.json({ message: "Theme deleted successfully" });
  } catch (error) {
    console.error("Delete theme error:", error);
    res.status(500).json({ message: "Failed to delete theme" });
  }
};

