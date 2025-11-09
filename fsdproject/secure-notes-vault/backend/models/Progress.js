import mongoose from "mongoose";

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  date: {
    type: String, // Format: YYYY-MM-DD
    required: true
  },
  hoursStudied: {
    type: Number,
    default: 0 // in minutes, converted to hours for display
  },
  tasksCompleted: {
    type: Number,
    default: 0
  },
  notesCreated: {
    type: Number,
    default: 0
  },
  pomodoroSessions: {
    type: Number,
    default: 0
  },
  lastActiveDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
progressSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model("Progress", progressSchema);


