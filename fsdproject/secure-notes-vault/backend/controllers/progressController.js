import Progress from "../models/Progress.js";
import User from "../models/User.js";

export const getProgress = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { user: req.user._id };

    if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate };
    } else {
      // Default to last 30 days
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 30);
      query.date = {
        $gte: start.toISOString().split("T")[0],
        $lte: end.toISOString().split("T")[0]
      };
    }

    const progress = await Progress.find(query).sort({ date: 1 });
    res.json(progress);
  } catch (error) {
    console.error("Get progress error:", error);
    res.status(500).json({ message: "Failed to fetch progress" });
  }
};

export const updateProgress = async (req, res) => {
  try {
    const { hoursStudied, tasksCompleted, notesCreated, pomodoroSessions } = req.body;
    const today = new Date().toISOString().split("T")[0];

    let progress = await Progress.findOne({ user: req.user._id, date: today });

    if (!progress) {
      progress = new Progress({
        user: req.user._id,
        date: today,
        hoursStudied: 0,
        tasksCompleted: 0,
        notesCreated: 0,
        pomodoroSessions: 0
      });
    }

    if (hoursStudied !== undefined) {
      progress.hoursStudied += hoursStudied; // in minutes
    }
    if (tasksCompleted !== undefined) {
      progress.tasksCompleted += tasksCompleted;
    }
    if (notesCreated !== undefined) {
      progress.notesCreated += notesCreated;
    }
    if (pomodoroSessions !== undefined) {
      progress.pomodoroSessions += pomodoroSessions;
    }

    progress.lastActiveDate = new Date();
    await progress.save();

    res.json(progress);
  } catch (error) {
    console.error("Update progress error:", error);
    res.status(500).json({ message: "Failed to update progress" });
  }
};

export const getStreak = async (req, res) => {
  try {
    const progress = await Progress.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(365); // Check last year

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < progress.length; i++) {
      const progressDate = new Date(progress[i].date);
      progressDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);

      if (progressDate.getTime() === expectedDate.getTime() && progress[i].hoursStudied > 0) {
        streak++;
      } else {
        break;
      }
    }

    res.json({ streak });
  } catch (error) {
    console.error("Get streak error:", error);
    res.status(500).json({ message: "Failed to calculate streak" });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split("T")[0];

    // Today's progress
    const todayProgress = await Progress.findOne({ user: req.user._id, date: today });
    
    // Last 7 days
    const weekProgress = await Progress.find({
      user: req.user._id,
      date: { $gte: weekAgoStr, $lte: today }
    });

    // Calculate totals
    const weekStats = weekProgress.reduce((acc, p) => {
      acc.hoursStudied += p.hoursStudied;
      acc.tasksCompleted += p.tasksCompleted;
      acc.notesCreated += p.notesCreated;
      acc.pomodoroSessions += p.pomodoroSessions;
      return acc;
    }, { hoursStudied: 0, tasksCompleted: 0, notesCreated: 0, pomodoroSessions: 0 });

    // Get streak
    const progress = await Progress.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(365);
    
    let streak = 0;
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < progress.length; i++) {
      const progressDate = new Date(progress[i].date);
      progressDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(todayDate);
      expectedDate.setDate(expectedDate.getDate() - i);

      if (progressDate.getTime() === expectedDate.getTime() && progress[i].hoursStudied > 0) {
        streak++;
      } else {
        break;
      }
    }

    res.json({
      today: todayProgress || {
        hoursStudied: 0,
        tasksCompleted: 0,
        notesCreated: 0,
        pomodoroSessions: 0
      },
      week: weekStats,
      streak
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
};

