import React, { useState, useEffect } from "react";
import API from "../services/api";
import { useTheme } from "../contexts/ThemeContext";
import "./ThemesMarketplace.css";

function ThemesMarketplace() {
  const [publicThemes, setPublicThemes] = useState([]);
  const [myThemes, setMyThemes] = useState([]);
  const [activeTab, setActiveTab] = useState("public");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTheme, setNewTheme] = useState({
    name: "",
    colors: { primary: "#667eea", secondary: "#f093fb", background: "#ffffff", text: "#000000", accent: "#4facfe" },
    backgroundImage: "",
    fontFamily: "Arial, sans-serif",
    description: "",
    isPublic: false
  });
  const { updatePreferences } = useTheme();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchThemes();
  }, [activeTab]);

  const fetchThemes = async () => {
    try {
      if (activeTab === "public") {
        const res = await API.get("/themes/public");
        setPublicThemes(res.data);
      } else {
        const res = await API.get("/themes/my-themes");
        setMyThemes(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch themes:", error);
    }
  };

  const handleApplyTheme = async (themeId) => {
    try {
      await API.post(`/themes/${themeId}/apply`);
      const theme = [...publicThemes, ...myThemes].find(t => t._id === themeId);
      if (theme) {
        await updatePreferences({
          backgroundColor: theme.colors.background,
          backgroundImage: theme.backgroundImage,
          fontFamily: theme.fontFamily
        });
        alert("Theme applied successfully!");
      }
    } catch (error) {
      alert("Failed to apply theme");
    }
  };

  const handleCreateTheme = async (e) => {
    e.preventDefault();
    if (!newTheme.name.trim()) return;

    setLoading(true);
    try {
      await API.post("/themes", newTheme);
      setShowCreateForm(false);
      setNewTheme({
        name: "",
        colors: { primary: "#667eea", secondary: "#f093fb", background: "#ffffff", text: "#000000", accent: "#4facfe" },
        backgroundImage: "",
        fontFamily: "Arial, sans-serif",
        description: "",
        isPublic: false
      });
      fetchThemes();
    } catch (error) {
      alert("Failed to create theme");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTheme = async (themeId) => {
    if (!window.confirm("Delete this theme?")) return;
    try {
      await API.delete(`/themes/${themeId}`);
      fetchThemes();
    } catch (error) {
      alert("Failed to delete theme");
    }
  };

  const themes = activeTab === "public" ? publicThemes : myThemes;

  return (
    <div className="themes-marketplace-container">
      <div className="themes-header">
        <h3>🎨 Themes Marketplace</h3>
        <div className="themes-tabs">
          <button
            className={activeTab === "public" ? "tab-active" : ""}
            onClick={() => setActiveTab("public")}
          >
            Public Themes
          </button>
          <button
            className={activeTab === "my" ? "tab-active" : ""}
            onClick={() => setActiveTab("my")}
          >
            My Themes
          </button>
          <button onClick={() => setShowCreateForm(true)} className="btn-create-theme">
            + Create
          </button>
        </div>
      </div>

      {showCreateForm && (
        <div className="create-theme-form">
          <h4>Create New Theme</h4>
          <form onSubmit={handleCreateTheme}>
            <input
              type="text"
              placeholder="Theme Name"
              value={newTheme.name}
              onChange={(e) => setNewTheme({ ...newTheme, name: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              value={newTheme.description}
              onChange={(e) => setNewTheme({ ...newTheme, description: e.target.value })}
              rows="3"
            />
            <div className="color-inputs">
              <label>
                Background Color:
                <input
                  type="color"
                  value={newTheme.colors.background}
                  onChange={(e) => setNewTheme({
                    ...newTheme,
                    colors: { ...newTheme.colors, background: e.target.value }
                  })}
                />
              </label>
              <label>
                Primary Color:
                <input
                  type="color"
                  value={newTheme.colors.primary}
                  onChange={(e) => setNewTheme({
                    ...newTheme,
                    colors: { ...newTheme.colors, primary: e.target.value }
                  })}
                />
              </label>
            </div>
            <input
              type="text"
              placeholder="Background Image URL (optional)"
              value={newTheme.backgroundImage}
              onChange={(e) => setNewTheme({ ...newTheme, backgroundImage: e.target.value })}
            />
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={newTheme.isPublic}
                onChange={(e) => setNewTheme({ ...newTheme, isPublic: e.target.checked })}
              />
              Make Public
            </label>
            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={loading}>
                Create Theme
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="themes-grid">
        {themes.length === 0 ? (
          <div className="empty-themes">No themes available</div>
        ) : (
          themes.map((theme) => (
            <div key={theme._id} className="theme-card">
              <div
                className="theme-preview"
                style={{
                  background: theme.colors.background,
                  backgroundImage: theme.backgroundImage ? `url(${theme.backgroundImage})` : "none"
                }}
              >
                <div
                  className="theme-preview-accent"
                  style={{ backgroundColor: theme.colors.primary }}
                />
              </div>
              <div className="theme-info">
                <h4>{theme.name}</h4>
                {theme.description && <p>{theme.description}</p>}
                <div className="theme-meta">
                  <span>By {theme.creatorName}</span>
                  {theme.isPublic && <span>📥 {theme.downloads} downloads</span>}
                </div>
              </div>
              <div className="theme-actions">
                <button
                  onClick={() => handleApplyTheme(theme._id)}
                  className="btn-apply-theme"
                >
                  Apply
                </button>
                {activeTab === "my" && (
                  <button
                    onClick={() => handleDeleteTheme(theme._id)}
                    className="btn-delete-theme"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ThemesMarketplace;


