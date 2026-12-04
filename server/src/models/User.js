const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },
    role: {
      type: String,
      enum: ["Admin", "Coordinator", "Student"],
      default: "Student",
      required: true,
    },
    title: {
      type: String,
      trim: true,
      default: "",
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      default: "Computer Engineering",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Locked"],
      default: "Active",
    },
    studentId: {
      type: String,
      trim: true,
      sparse: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userSchema.index({ name: "text", email: "text", department: "text", role: "text" });

module.exports = mongoose.model("User", userSchema);
