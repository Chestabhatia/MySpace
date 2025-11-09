import User from "../models/User.js";

export const getPreferences = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("preferences");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user.preferences || {});
  } catch (error) {
    console.error("Get preferences error:", error);
    res.status(500).json({ message: "Failed to fetch preferences" });
  }
};

export const updatePreferences = async (req, res) => {
  try {
    const { theme, backgroundColor, backgroundImage, fontFamily, fontSize, productivityMode, customAudioUrls } = req.body;
    
    const updateData = {};
    if (theme) updateData["preferences.theme"] = theme;
    if (backgroundColor) updateData["preferences.backgroundColor"] = backgroundColor;
    if (backgroundImage !== undefined) updateData["preferences.backgroundImage"] = backgroundImage;
    if (fontFamily) updateData["preferences.fontFamily"] = fontFamily;
    if (fontSize) updateData["preferences.fontSize"] = fontSize;
    if (productivityMode) updateData["preferences.productivityMode"] = productivityMode;
    if (customAudioUrls !== undefined) updateData["preferences.customAudioUrls"] = customAudioUrls;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true }
    ).select("preferences");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "Preferences updated successfully", preferences: user.preferences });
  } catch (error) {
    console.error("Update preferences error:", error);
    res.status(500).json({ message: "Failed to update preferences" });
  }
};

