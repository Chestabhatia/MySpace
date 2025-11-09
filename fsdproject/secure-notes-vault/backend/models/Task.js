import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ""
  },
  completed: {
    type: Boolean,
    default: false
  },
  dueDate: {
    type: Date,
    default: null
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },
  date: {
    type: String, // Format: YYYY-MM-DD for daily tasks
    required: true
  },
  isDailyGoal: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model("Task", taskSchema);


