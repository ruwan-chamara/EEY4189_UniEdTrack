const mongoose = require("mongoose");

const studentGpaSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, "Student ID is required"],
      unique: true,
      trim: true,
    },
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    department: {
      type: String,
      trim: true,
      default: "Computer Engineering",
    },
    gpa: {
      type: Number,
      required: true,
      min: 0,
      max: 4,
      default: 0,
    },
    totalCredits: {
      type: Number,
      default: 0,
      min: 0,
    },
    academicStatus: {
      type: String,
      enum: ["Dean's List", "Good Standing", "Probation"],
      default: "Good Standing",
    },
    lastCalculatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudentGpa", studentGpaSchema);
