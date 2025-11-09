import React, { useState, useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import "./ThemeSettings.css";

function ThemeSettings() {
  const { preferences, updatePreferences, setProductivityMode } = useTheme();
  const [localPrefs, setLocalPrefs] = useState(preferences);

  // Sync localPrefs when preferences change from context
  useEffect(() => {
    if (preferences) {
      setLocalPrefs(preferences);
    }
  }, [preferences]);

  const themes = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "focus", label: "Focus Mode" },
    { value: "aesthetic", label: "Aesthetic" },
    { value: "minimal", label: "Minimal" }
  ];

  const productivityModes = [
    { value: "normal", label: "Normal", icon: "📝" },
    { value: "focus", label: "Focus Mode", icon: "🎯", desc: "Dark theme + timer + no distractions" },
    { value: "relax", label: "Relax Mode", icon: "🌙", desc: "Soft colors + music" },
    { value: "exam", label: "Exam Mode", icon: "📚", desc: "Timer + high contrast background" }
  ];

  const fontFamilies = [
    "Arial, sans-serif",
    "Georgia, serif",
    "Times New Roman, serif",
    "Courier New, monospace",
    "Verdana, sans-serif",
    "Helvetica, sans-serif"
  ];

  const handleChange = async (field, value) => {
    const updated = { ...localPrefs, [field]: value };
    setLocalPrefs(updated);
    // Apply immediately for better UX
    await updatePreferences(updated);
  };

  const handleSave = async () => {
    const success = await updatePreferences(localPrefs);
    if (success) {
      alert("Settings saved successfully!");
    } else {
      alert("Failed to save settings");
    }
  };

  const handleModeChange = async (mode) => {
    await setProductivityMode(mode);
    setLocalPrefs({ ...localPrefs, productivityMode: mode });
  };

  return (
    <div className="theme-settings-container">
      <h3>⚙️ Theme & Preferences</h3>

      <div className="settings-section">
        <label>Theme</label>
        <select
          value={localPrefs.theme}
          onChange={(e) => handleChange("theme", e.target.value)}
          className="settings-select"
        >
          {themes.map(theme => (
            <option key={theme.value} value={theme.value}>{theme.label}</option>
          ))}
        </select>
      </div>

      <div className="settings-section">
        <label>Background Color</label>
        <div className="color-picker-group">
          <input
            type="color"
            value={localPrefs.backgroundColor}
            onChange={(e) => handleChange("backgroundColor", e.target.value)}
            className="color-picker"
          />
          <input
            type="text"
            value={localPrefs.backgroundColor}
            onChange={(e) => handleChange("backgroundColor", e.target.value)}
            className="color-input"
            placeholder="#ffffff"
          />
        </div>
      </div>

      <div className="settings-section">
        <label>Background Image URL (optional)</label>
        <input
          type="text"
          value={localPrefs.backgroundImage}
          onChange={(e) => handleChange("backgroundImage", e.target.value)}
          className="settings-input"
          placeholder="https://example.com/image.jpg"
        />
      </div>

      <div className="settings-section">
        <label>Font Family</label>
        <select
          value={localPrefs.fontFamily}
          onChange={(e) => handleChange("fontFamily", e.target.value)}
          className="settings-select"
        >
          {fontFamilies.map(font => (
            <option key={font} value={font}>{font}</option>
          ))}
        </select>
      </div>

      <div className="settings-section">
        <label>Font Size: {localPrefs.fontSize}px</label>
        <input
          type="range"
          min="12"
          max="24"
          value={localPrefs.fontSize}
          onChange={(e) => handleChange("fontSize", parseInt(e.target.value))}
          className="settings-range"
        />
      </div>

      <div className="settings-section">
        <label>Productivity Modes</label>
        <div className="productivity-modes">
          {productivityModes.map(mode => (
            <button
              key={mode.value}
              onClick={() => handleModeChange(mode.value)}
              className={`mode-button ${localPrefs.productivityMode === mode.value ? "active" : ""}`}
            >
              <span className="mode-icon">{mode.icon}</span>
              <div className="mode-info">
                <div className="mode-label">{mode.label}</div>
                {mode.desc && <div className="mode-desc">{mode.desc}</div>}
              </div>
            </button>
          ))}
        </div>
      </div>

      <button onClick={handleSave} className="btn-save-settings">
        Save Settings
      </button>
    </div>
  );
}

export default ThemeSettings;

