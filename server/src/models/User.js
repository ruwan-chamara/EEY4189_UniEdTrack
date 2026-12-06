// Import Mongoose
const mongoose = require("mongoose");

// Create the User schema
const userSchema = new mongoose.Schema(
  {
    // User's full name
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // User's email address
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Student ID (not required for Admin or Coordinator)
    studentId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    // User's role
    role: {
      type: String,
      required: true,
      enum: ["Admin", "Coordinator", "Lecturer", "Student"],
    },

    // User's department
    department: {
      type: String,
      default: "Computer Engineering",
      trim: true,
    },

    // User account status
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    // Automatically save createdAt and updatedAt
    timestamps: true,
  }
);

// Create and export the User model
const User = mongoose.model("User", userSchema);

module.exports = User;
