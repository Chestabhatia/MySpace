import React, { useState } from "react";
import API from "../services/api";
import "./CloudSync.css";

function CloudSync() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const exportData = async () => {
    setLoading(true);
    setMessage("");
    try {
      // Fetch all user data
      const [notesRes, tasksRes, progressRes, preferencesRes] = await Promise.all([
        API.get("/notes"),
        API.get("/tasks"),
        API.get("/progress"),
        API.get("/preferences")
      ]);

      const exportData = {
        exportDate: new Date().toISOString(),
        notes: notesRes.data,
        tasks: tasksRes.data,
        progress: progressRes.data,
        preferences: preferencesRes.data
      };

      // Create and download JSON file
      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `notes-vault-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setMessage("Data exported successfully!");
    } catch (error) {
      console.error("Export error:", error);
      setMessage("Failed to export data");
    } finally {
      setLoading(false);
    }
  };

  const importData = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setMessage("");

    try {
      const fileText = await file.text();
      const importData = JSON.parse(fileText);

      // Validate import data
      if (!importData.notes || !Array.isArray(importData.notes)) {
        throw new Error("Invalid import file format");
      }

      // Import notes
      for (const note of importData.notes) {
        try {
          await API.post("/notes", {
            title: note.title,
            content: note.content,
            category: note.category,
            tags: note.tags,
            color: note.color,
            isEncrypted: note.isEncrypted
          });
        } catch (error) {
          console.error("Failed to import note:", error);
        }
      }

      // Import tasks
      if (importData.tasks && Array.isArray(importData.tasks)) {
        for (const task of importData.tasks) {
          try {
            await API.post("/tasks", {
              title: task.title,
              description: task.description,
              completed: task.completed,
              date: task.date,
              isDailyGoal: task.isDailyGoal
            });
          } catch (error) {
            console.error("Failed to import task:", error);
          }
        }
      }

      // Import preferences
      if (importData.preferences) {
        await API.put("/preferences", importData.preferences);
      }

      setMessage("Data imported successfully! Please refresh the page.");
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error("Import error:", error);
      setMessage("Failed to import data. Please check the file format.");
    } finally {
      setLoading(false);
      // Reset file input
      event.target.value = "";
    }
  };

  return (
    <div className="cloud-sync-container">
      <h3>☁️ Cloud Sync & Backup</h3>
      <p className="sync-description">
        Export your data as a JSON file or import from a previous backup.
      </p>

      <div className="sync-actions">
        <button
          onClick={exportData}
          disabled={loading}
          className="btn-export"
        >
          {loading ? "Exporting..." : "📥 Export All Data"}
        </button>

        <label className="btn-import">
          <input
            type="file"
            accept=".json"
            onChange={importData}
            disabled={loading}
            style={{ display: "none" }}
          />
          {loading ? "Importing..." : "📤 Import Data"}
        </label>
      </div>

      {message && (
        <div className={`sync-message ${message.includes("success") ? "success" : "error"}`}>
          {message}
        </div>
      )}

      <div className="sync-info">
        <p><strong>Auto-sync:</strong> Your data is automatically saved to MongoDB cloud storage.</p>
        <p><strong>Manual backup:</strong> Export your data regularly for additional safety.</p>
      </div>
    </div>
  );
}

export default CloudSync;


