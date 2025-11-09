import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    minlength: [2, "Name must be at least 2 characters long"],
    validate: {
      validator: function(v) {
        return /^[a-zA-Z\s]+$/.test(v);
      },
      message: "Name must contain only letters and spaces"
    }
  },
  email: {
    type: String,
    unique: true,
    required: [true, "Email is required"],
    trim: true,
    lowercase: true,
    validate: {
      validator: function(v) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: "Please enter a valid email address"
    }
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [8, "Password must be at least 8 characters long"]
  },
  preferences: {
    theme: {
      type: String,
      default: "light",
      enum: ["light", "dark", "focus", "aesthetic", "minimal"]
    },
    backgroundColor: {
      type: String,
      default: "#ffffff"
    },
    backgroundImage: {
      type: String,
      default: ""
    },
    fontFamily: {
      type: String,
      default: "Arial, sans-serif"
    },
    fontSize: {
      type: Number,
      default: 16
    },
    productivityMode: {
      type: String,
      default: "normal",
      enum: ["normal", "focus", "relax", "exam"]
    },
    customAudioUrls: {
      type: Object,
      default: {}
    }
  }
}, {
  timestamps: true
});

export default mongoose.model("User", userSchema);
