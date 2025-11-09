import Task from "../models/Task.js";

export const getTasks = async (req, res) => {
  try {
    const { date } = req.query;
    const query = { user: req.user._id };
    
    if (date) {
      query.date = date;
    } else {
      // Default to today
      const today = new Date().toISOString().split("T")[0];
      query.date = today;
    }

    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ message: "Failed to fetch tasks" });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, priority, date, isDailyGoal } = req.body;
    
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }

    const taskDate = date || new Date().toISOString().split("T")[0];
    
    const task = new Task({
      user: req.user._id,
      title: title.trim(),
      description: description || "",
      dueDate: dueDate || null,
      priority: priority || "medium",
      date: taskDate,
      isDailyGoal: isDailyGoal || false
    });

    await task.save();
    res.status(201).json(task);
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ message: "Failed to create task" });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed, dueDate, priority, isDailyGoal } = req.body;

    const task = await Task.findOne({ _id: id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description;
    if (completed !== undefined) task.completed = completed;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (priority !== undefined) task.priority = priority;
    if (isDailyGoal !== undefined) task.isDailyGoal = isDailyGoal;

    await task.save();
    res.json(task);
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ message: "Failed to update task" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findOneAndDelete({ _id: id, user: req.user._id });
    
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ message: "Failed to delete task" });
  }
};

export const resetDailyTasks = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    
    // Mark all daily goals from previous days as incomplete
    await Task.updateMany(
      { 
        user: req.user._id, 
        isDailyGoal: true, 
        date: { $ne: today },
        completed: false 
      },
      { 
        $set: { completed: false } 
      }
    );

    res.json({ message: "Daily tasks reset successfully" });
  } catch (error) {
    console.error("Reset daily tasks error:", error);
    res.status(500).json({ message: "Failed to reset daily tasks" });
  }
};

