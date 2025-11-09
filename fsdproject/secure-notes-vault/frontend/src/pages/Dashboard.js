import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import AIAssistant from "../components/AIAssistant";
import MenuDropdown from "../components/MenuDropdown";
import ToDoList from "../components/ToDoList";
import MotivationQuote from "../components/MotivationQuote";
import ProgressTracker from "../components/ProgressTracker";
import MusicPlayer from "../components/MusicPlayer";
import ThemesMarketplace from "../components/ThemesMarketplace";
import ThemeSettings from "../components/ThemeSettings";
import CloudSync from "../components/CloudSync";
import "./Dashboard.css";

function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [form, setForm] = useState({ 
    title: "", 
    content: "", 
    category: "General", 
    tags: [], 
    color: "#ffffff",
    isEncrypted: false 
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const [viewMode, setViewMode] = useState("all"); // all, favorites, archived, deleted
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [showStats, setShowStats] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [activeTab, setActiveTab] = useState("notes"); // notes, study, themes, settings
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotes();
    fetchCategories();
    fetchTags();
    fetchStatistics();
    fetchUserInfo();
  }, []);

  const fetchUserInfo = async () => {
    try {
      // Decode token to get user info (basic implementation)
      const token = localStorage.getItem("token");
      if (token) {
        // In a real app, you'd have a /api/auth/me endpoint
        // For now, we'll just show placeholder info
        setUserInfo({ email: "user@example.com", username: "User" });
      }
    } catch (error) {
      console.error("Failed to fetch user info");
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [selectedCategory, selectedTag, viewMode]);

  useEffect(() => {
    filterNotes();
  }, [notes, searchQuery]);

  const fetchNotes = async () => {
    try {
      const params = {};
      if (viewMode === "favorites") params.favorite = "true";
      if (viewMode === "archived") params.archived = "true";
      if (viewMode === "deleted") params.deleted = "true";
      if (selectedCategory !== "all") params.category = selectedCategory;
      if (selectedTag !== "all") params.tag = selectedTag;
      if (searchQuery) params.search = searchQuery;

      const res = await API.get("/notes", { params });
      setNotes(res.data);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get("/notes/categories");
      setCategories(res.data);
    } catch (error) {
      console.error("Failed to fetch categories");
    }
  };

  const fetchTags = async () => {
    try {
      const res = await API.get("/notes/tags");
      setTags(res.data);
    } catch (error) {
      console.error("Failed to fetch tags");
    }
  };

  const fetchStatistics = async () => {
    try {
      const res = await API.get("/notes/stats");
      setStatistics(res.data);
    } catch (error) {
      console.error("Failed to fetch statistics");
    }
  };

  const filterNotes = () => {
    let filtered = [...notes];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(note => 
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
      );
    }

    setFilteredNotes(filtered);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingNote) {
        await API.put(`/notes/${editingNote._id}`, form);
      } else {
        await API.post("/notes", form);
      }
      resetForm();
      fetchNotes();
      fetchCategories();
      fetchTags();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save note");
    }
  };

  const handleEdit = (note) => {
    setEditingNote(note);
    setForm({
      title: note.title,
      content: note.content,
      category: note.category || "General",
      tags: note.tags || [],
      color: note.color || "#ffffff",
      isEncrypted: note.isEncrypted || false
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    try {
      await API.delete(`/notes/${id}`);
      fetchNotes();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete note");
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      await API.patch(`/notes/${id}/favorite`);
      fetchNotes();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update favorite");
    }
  };

  const handleArchive = async (id) => {
    try {
      await API.patch(`/notes/${id}/archive`);
      fetchNotes();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to archive note");
    }
  };

  const handleUnarchive = async (id) => {
    try {
      await API.patch(`/notes/${id}/unarchive`);
      fetchNotes();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to unarchive note");
    }
  };

  const handleRestore = async (id) => {
    try {
      await API.patch(`/notes/${id}/restore`);
      fetchNotes();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to restore note");
    }
  };

  const handlePermanentDelete = async (id) => {
    if (!window.confirm("Are you sure? This action cannot be undone!")) return;
    try {
      await API.delete(`/notes/${id}/permanent`);
      fetchNotes();
      fetchStatistics();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete note");
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm({ ...form, tags: [...form.tags, tagInput.trim()] });
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setForm({ ...form, tags: form.tags.filter(tag => tag !== tagToRemove) });
  };

  const resetForm = () => {
    setForm({ 
      title: "", 
      content: "", 
      category: "General", 
      tags: [], 
      color: "#ffffff",
      isEncrypted: false 
    });
    setShowForm(false);
    setEditingNote(null);
    setTagInput("");
  };

  const exportNote = (note) => {
    const content = `Title: ${note.title}\nCategory: ${note.category}\nTags: ${note.tags.join(", ")}\nCreated: ${new Date(note.createdAt).toLocaleString()}\n\n${note.content}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note.title.replace(/[^a-z0-9]/gi, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const colorOptions = [
    "#ffffff", "#ffebee", "#f3e5f5", "#e8eaf6", "#e3f2fd",
    "#e0f2f1", "#f1f8e9", "#fffde7", "#fff3e0", "#fce4ec"
  ];

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <div className="nav-content">
          <h1 
  className="dashboard-title" 
  style={{ display: "flex", alignItems: "center", gap: "10px" }}
>
  <img 
    src="/favicon_io/logo512.png" 
    alt="App Logo" 
    style={{ height: "40px", width: "40px", borderRadius: "8px" }}
  />
  MySpace
</h1>

          <div className="nav-links">
            <button onClick={() => setShowStats(!showStats)} className="btn-nav">
              📊 Stats
            </button>
            <MenuDropdown
              onShowProfile={() => setShowProfile(true)}
              onShowSettings={() => setShowSettings(true)}
              onShowStats={() => setShowStats(true)}
              onShowHelp={() => setShowHelp(true)}
            />
          </div>
        </div>
      </nav>

      <div className="dashboard-tabs">
        <button
          className={activeTab === "notes" ? "tab-btn active" : "tab-btn"}
          onClick={() => setActiveTab("notes")}
        >
          📝 Notes
        </button>
        <button
          className={activeTab === "study" ? "tab-btn active" : "tab-btn"}
          onClick={() => setActiveTab("study")}
        >
          📚 Study Hub
        </button>
        <button
          className={activeTab === "themes" ? "tab-btn active" : "tab-btn"}
          onClick={() => setActiveTab("themes")}
        >
          🎨 Themes
        </button>
        <button
          className={activeTab === "settings" ? "tab-btn active" : "tab-btn"}
          onClick={() => setActiveTab("settings")}
        >
          ⚙️ Settings
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === "study" && (
          <>
            <MotivationQuote />
            <div className="study-grid">
              <div className="study-col">
                <ToDoList />
                <ProgressTracker />
              </div>
              <div className="study-col">
                <MusicPlayer />
              </div>
            </div>
          </>
        )}

        {activeTab === "themes" && (
          <>
            <ThemeSettings />
            <ThemesMarketplace />
          </>
        )}

        {activeTab === "settings" && (
          <>
            <CloudSync />
            <ThemeSettings />
          </>
        )}

        {activeTab === "notes" && (
          <>
            {showStats && statistics && (
              <div className="stats-card">
                <h3>📊 Statistics</h3>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value">{statistics.totalNotes}</div>
                    <div className="stat-label">Total Notes</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{statistics.favoriteNotes}</div>
                    <div className="stat-label">Favorites</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{statistics.archivedNotes}</div>
                    <div className="stat-label">Archived</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value">{statistics.recentNotes}</div>
                    <div className="stat-label">Last 7 Days</div>
                  </div>
                </div>
                {statistics.categoryStats && statistics.categoryStats.length > 0 && (
                  <div className="category-stats">
                    <h4>By Category:</h4>
                    {statistics.categoryStats.map((cat, idx) => (
                      <div key={idx} className="category-stat-item">
                        <span>{cat._id}</span>
                        <span>{cat.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="dashboard-header">
              <div className="header-left">
                <h2>
                  {viewMode === "favorites" && "⭐ Favorites"}
                  {viewMode === "archived" && "📦 Archived"}
                  {viewMode === "deleted" && "🗑️ Trash"}
                  {viewMode === "all" && "My Notes"}
                </h2>
              </div>
              <button onClick={() => setShowForm(true)} className="btn-primary">
                + New Note
              </button>
            </div>

            <div className="filters-section">
              <div className="filter-group">
                <input
                  type="text"
                  placeholder="🔍 Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="filter-group">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <select
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Tags</option>
                  {tags.map((tag) => (
                    <option key={tag} value={tag}>{tag}</option>
                  ))}
                </select>
              </div>
              <div className="view-mode-buttons">
                <button
                  className={viewMode === "all" ? "btn-mode active" : "btn-mode"}
                  onClick={() => setViewMode("all")}
                >
                  All
                </button>
                <button
                  className={viewMode === "favorites" ? "btn-mode active" : "btn-mode"}
                  onClick={() => setViewMode("favorites")}
                >
                  ⭐ Favorites
                </button>
                <button
                  className={viewMode === "archived" ? "btn-mode active" : "btn-mode"}
                  onClick={() => setViewMode("archived")}
                >
                  📦 Archived
                </button>
                <button
                  className={viewMode === "deleted" ? "btn-mode active" : "btn-mode"}
                  onClick={() => setViewMode("deleted")}
                >
                  🗑️ Trash
                </button>
              </div>
            </div>

            {showForm && (
              <div className="note-form-card">
                <h3>{editingNote ? "Edit Note" : "Create New Note"}</h3>
                <form onSubmit={handleSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Title</label>
                      <input
                        type="text"
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder="Enter note title"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <input
                        type="text"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        placeholder="Category"
                        list="categories"
                      />
                      <datalist id="categories">
                        {categories.map((cat) => (
                          <option key={cat} value={cat} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                  
                  <div className="form-group">
                    <label>Content</label>
                    <textarea
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                      placeholder="Enter note content"
                      rows="8"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Tags</label>
                      <div className="tag-input-group">
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                          placeholder="Add tag and press Enter"
                        />
                        <button type="button" onClick={handleAddTag} className="btn-tag-add">+</button>
                      </div>
                      <div className="tags-display">
                        {form.tags.map((tag, idx) => (
                          <span key={idx} className="tag-badge">
                            {tag}
                            <button
                              type="button"
                              onClick={() => handleRemoveTag(tag)}
                              className="tag-remove"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Color</label>
                      <div className="color-picker">
                        {colorOptions.map((color) => (
                          <button
                            key={color}
                            type="button"
                            className={`color-option ${form.color === color ? "active" : ""}`}
                            style={{ backgroundColor: color }}
                            onClick={() => setForm({ ...form, color })}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={form.isEncrypted}
                        onChange={(e) => setForm({ ...form, isEncrypted: e.target.checked })}
                      />
                      🔒 Encrypt this note
                    </label>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn-primary">
                      {editingNote ? "Update" : "Create"}
                    </button>
                    <button type="button" onClick={resetForm} className="btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {filteredNotes.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📝</div>
                <h3>No notes found</h3>
                <p>
                  {viewMode === "deleted" 
                    ? "Trash is empty" 
                    : viewMode === "archived"
                    ? "No archived notes"
                    : viewMode === "favorites"
                    ? "No favorite notes"
                    : "Create your first secure note to get started"}
                </p>
              </div>
            ) : (
              <div className="notes-grid">
                {filteredNotes.map((note) => (
                  <div
                    key={note._id}
                    className="note-card"
                    style={{ backgroundColor: note.color || "#ffffff" }}
                  >
                <div className="note-header">
                  <h3>{note.title}</h3>
                  <div className="note-actions">
                    {!note.isDeleted && (
                      <>
                        <button
                          onClick={() => handleToggleFavorite(note._id)}
                          className={`btn-icon ${note.isFavorite ? "favorite" : ""}`}
                          title="Favorite"
                        >
                          {note.isFavorite ? "⭐" : "☆"}
                        </button>
                        <button
                          onClick={() => exportNote(note)}
                          className="btn-icon"
                          title="Export"
                        >
                          📥
                        </button>
                      </>
                    )}
                    {!note.isDeleted && !note.isArchived && (
                      <button
                        onClick={() => handleArchive(note._id)}
                        className="btn-icon"
                        title="Archive"
                      >
                        📦
                      </button>
                    )}
                    {note.isArchived && (
                      <button
                        onClick={() => handleUnarchive(note._id)}
                        className="btn-icon"
                        title="Unarchive"
                      >
                        📤
                      </button>
                    )}
                    {!note.isDeleted && (
                      <button
                        onClick={() => handleEdit(note)}
                        className="btn-icon"
                        title="Edit"
                      >
                        ✏️
                      </button>
                    )}
                    {note.isDeleted ? (
                      <>
                        <button
                          onClick={() => handleRestore(note._id)}
                          className="btn-icon"
                          title="Restore"
                        >
                          ♻️
                        </button>
                        <button
                          onClick={() => handlePermanentDelete(note._id)}
                          className="btn-icon danger"
                          title="Delete Permanently"
                        >
                          🗑️
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleDelete(note._id)}
                        className="btn-icon"
                        title="Delete"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </div>
                {note.category && (
                  <div className="note-category">📁 {note.category}</div>
                )}
                {note.tags && note.tags.length > 0 && (
                  <div className="note-tags">
                    {note.tags.map((tag, idx) => (
                      <span key={idx} className="tag">#{tag}</span>
                    ))}
                  </div>
                )}
                {note.isEncrypted && (
                  <div className="encrypted-badge">🔒 Encrypted</div>
                )}
                <div className="note-content">
                  <p>{note.content}</p>
                </div>
                <div className="note-footer">
                  <span className="note-date">
                    {new Date(note.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="modal-overlay" onClick={() => setShowProfile(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>👤 Profile</h2>
              <button className="modal-close" onClick={() => setShowProfile(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="profile-section">
                <div className="profile-avatar">👤</div>
                <div className="profile-info">
                  <h3>{userInfo?.username || "User"}</h3>
                  <p>{userInfo?.email || "user@example.com"}</p>
                </div>
              </div>
              <div className="profile-stats">
                <div className="profile-stat">
                  <span className="stat-label">Total Notes</span>
                  <span className="stat-value">{statistics?.totalNotes || 0}</span>
                </div>
                <div className="profile-stat">
                  <span className="stat-label">Favorites</span>
                  <span className="stat-value">{statistics?.favoriteNotes || 0}</span>
                </div>
                <div className="profile-stat">
                  <span className="stat-label">Archived</span>
                  <span className="stat-value">{statistics?.archivedNotes || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>⚙️ Settings</h2>
              <button className="modal-close" onClick={() => setShowSettings(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="settings-section">
                <h3>Preferences</h3>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    <span>Enable notifications</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" />
                    <span>Auto-save notes</span>
                  </label>
                </div>
                <div className="setting-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    <span>Show encrypted badge</span>
                  </label>
                </div>
              </div>
              <div className="settings-section">
                <h3>Data Management</h3>
                <button className="btn-secondary" style={{ width: "100%", marginTop: "0.5rem" }}>
                  Export All Notes
                </button>
                <button className="btn-secondary" style={{ width: "100%", marginTop: "0.5rem" }}>
                  Clear Cache
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="modal-overlay" onClick={() => setShowHelp(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>❓ Help & Support</h2>
              <button className="modal-close" onClick={() => setShowHelp(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="help-section">
                <h3>Getting Started</h3>
                <p>Create, organize, and secure your notes with our easy-to-use interface.</p>
              </div>
              <div className="help-section">
                <h3>Features</h3>
                <ul>
                  <li>🔒 Encrypt sensitive notes</li>
                  <li>📁 Organize with categories and tags</li>
                  <li>⭐ Mark favorites for quick access</li>
                  <li>📦 Archive notes you don't need right now</li>
                  <li>🔍 Search through all your notes</li>
                  <li>🤖 Use AI assistant for help</li>
                </ul>
              </div>
              <div className="help-section">
                <h3>Keyboard Shortcuts</h3>
                <ul>
                  <li><kbd>Ctrl/Cmd + N</kbd> - New note</li>
                  <li><kbd>Ctrl/Cmd + F</kbd> - Search</li>
                  <li><kbd>Esc</kbd> - Close modals</li>
                </ul>
              </div>
              <div className="help-section">
                <h3>Need More Help?</h3>
                <p>Contact support at: support@notesvault.com</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <AIAssistant 
        onNoteCreated={() => {
          fetchNotes();
          fetchCategories();
          fetchTags();
          fetchStatistics();
        }}
        onNotesUpdated={() => {
          fetchNotes();
          fetchStatistics();
        }}
      />
    </div>
  );
}

export default Dashboard;
