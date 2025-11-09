import React, { useState, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import API from "../services/api";
import "./ProgressTracker.css";

function ProgressTracker() {
  const [stats, setStats] = useState(null);
  const [progressData, setProgressData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
    fetchProgressData();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await API.get("/progress/dashboard");
      setStats(res.data);
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProgressData = async () => {
    try {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 7);
      
      const res = await API.get("/progress", {
        params: {
          startDate: start.toISOString().split("T")[0],
          endDate: end.toISOString().split("T")[0]
        }
      });
      
      const formatted = res.data.map(item => ({
        date: new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        hours: (item.hoursStudied / 60).toFixed(1),
        tasks: item.tasksCompleted,
        notes: item.notesCreated,
        pomodoros: item.pomodoroSessions
      }));
      setProgressData(formatted);
    } catch (error) {
      console.error("Failed to fetch progress data:", error);
    }
  };

  if (loading) {
    return <div className="progress-tracker-container">Loading...</div>;
  }

  const today = stats?.today || {};
  const week = stats?.week || {};
  const streak = stats?.streak || 0;

  return (
    <div className="progress-tracker-container">
      <h3>📊 Progress Dashboard</h3>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-value">{streak}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏱️</div>
          <div className="stat-value">{(today.hoursStudied / 60).toFixed(1)}h</div>
          <div className="stat-label">Today</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-value">{today.tasksCompleted}</div>
          <div className="stat-label">Tasks Done</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-value">{today.notesCreated}</div>
          <div className="stat-label">Notes Created</div>
        </div>
      </div>

      <div className="week-stats">
        <h4>This Week</h4>
        <div className="week-stats-grid">
          <div className="week-stat">
            <span className="week-stat-label">Hours Studied:</span>
            <span className="week-stat-value">{(week.hoursStudied / 60).toFixed(1)}h</span>
          </div>
          <div className="week-stat">
            <span className="week-stat-label">Tasks Completed:</span>
            <span className="week-stat-value">{week.tasksCompleted}</span>
          </div>
          <div className="week-stat">
            <span className="week-stat-label">Notes Created:</span>
            <span className="week-stat-value">{week.notesCreated}</span>
          </div>
          <div className="week-stat">
            <span className="week-stat-label">Pomodoro Sessions:</span>
            <span className="week-stat-value">{week.pomodoroSessions}</span>
          </div>
        </div>
      </div>

      {progressData.length > 0 && (
        <div className="charts-section">
          <div className="chart-container">
            <h4>Study Hours (Last 7 Days)</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="hours" stroke="#667eea" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-container">
            <h4>Activity Overview</h4>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="tasks" fill="#f093fb" />
                <Bar dataKey="notes" fill="#4facfe" />
                <Bar dataKey="pomodoros" fill="#43e97b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProgressTracker;


