import React, { useState, useEffect } from "react";
import API from "../services/api";
import "./ToDoList.css";

function ToDoList() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: "", description: "", isDailyGoal: false });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [selectedDate]);

  const fetchTasks = async () => {
    try {
      const res = await API.get("/tasks", { params: { date: selectedDate } });
      setTasks(res.data);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    setLoading(true);
    try {
      await API.post("/tasks", {
        ...newTask,
        date: selectedDate
      });
      setNewTask({ title: "", description: "", isDailyGoal: false });
      fetchTasks();
    } catch (error) {
      alert("Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (taskId, completed) => {
    try {
      await API.put(`/tasks/${taskId}`, { completed: !completed });
      fetchTasks();
    } catch (error) {
      alert("Failed to update task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await API.delete(`/tasks/${taskId}`);
      fetchTasks();
    } catch (error) {
      alert("Failed to delete task");
    }
  };

  const handleResetDaily = async () => {
    if (!window.confirm("Reset all daily goals?")) return;
    try {
      await API.post("/tasks/reset-daily");
      fetchTasks();
    } catch (error) {
      alert("Failed to reset daily tasks");
    }
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  return (
    <div className="todo-list-container">
      <div className="todo-header">
        <h3>📋 To-Do List</h3>
        <div className="todo-date-selector">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="date-input"
          />
        </div>
      </div>

      <div className="todo-progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
        <span className="progress-text">
          {completedCount} / {totalCount} completed
        </span>
      </div>

      <form onSubmit={handleCreateTask} className="todo-form">
        <input
          type="text"
          placeholder="Add a new task..."
          value={newTask.title}
          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          className="todo-input"
          required
        />
        <div className="todo-form-options">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={newTask.isDailyGoal}
              onChange={(e) => setNewTask({ ...newTask, isDailyGoal: e.target.checked })}
            />
            Daily Goal
          </label>
          <button type="submit" className="btn-add-task" disabled={loading}>
            Add
          </button>
        </div>
      </form>

      <div className="todo-list">
        {tasks.length === 0 ? (
          <div className="empty-tasks">No tasks for this date</div>
        ) : (
          tasks.map((task) => (
            <div key={task._id} className={`todo-item ${task.completed ? "completed" : ""}`}>
              <div className="todo-item-content">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggleComplete(task._id, task.completed)}
                  className="todo-checkbox"
                />
                <div className="todo-text">
                  <div className="todo-title">{task.title}</div>
                  {task.description && (
                    <div className="todo-description">{task.description}</div>
                  )}
                  {task.isDailyGoal && (
                    <span className="daily-goal-badge">🎯 Daily Goal</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleDeleteTask(task._id)}
                className="btn-delete-task"
                title="Delete"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      {tasks.some(t => t.isDailyGoal) && (
        <button onClick={handleResetDaily} className="btn-reset-daily">
          Reset Daily Goals
        </button>
      )}
    </div>
  );
}

export default ToDoList;


