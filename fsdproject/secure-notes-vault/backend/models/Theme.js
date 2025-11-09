import mongoose from "mongoose";

const themeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  creatorName: {
    type: String,
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  colors: {
    primary: {
      type: String,
      default: "#667eea"
    },
    secondary: {
      type: String,
      default: "#f093fb"
    },
    background: {
      type: String,
      default: "#ffffff"
    },
    text: {
      type: String,
      default: "#000000"
    },
    accent: {
      type: String,
      default: "#4facfe"
    }
  },
  backgroundImage: {
    type: String,
    default: ""
  },
  fontFamily: {
    type: String,
    default: "Arial, sans-serif"
  },
  description: {
    type: String,
    default: ""
  },
  downloads: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

export default mongoose.model("Theme", themeSchema);


