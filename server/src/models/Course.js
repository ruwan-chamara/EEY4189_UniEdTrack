const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    courseCode: {
      type: String,
      required: [true, "Course code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    courseName: {
      type: String,
      required: [true, "Course name is required"],
      trim: true,
    },
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    coordinatorName: {
      type: String,
      required: [true, "Coordinator is required"],
      trim: true,
    },
    studentCount: {
      type: Number,
      default: 0,
      min: [0, "Student count cannot be negative"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      default: "Computer Engineering",
    },
    semester: {
      type: String,
      required: [true, "Semester is required"],
      trim: true,
      default: "2024/25 Semester 1",
    },
    credits: {
      type: Number,
      default: 3,
      min: [1, "Credits must be at least 1"],
    },
    status: {
      type: String,
      enum: ["Active", "Archived"],
      default: "Active",
    },
  },
  { timestamps: true }
);

courseSchema.index({ courseCode: "text", courseName: "text", coordinatorName: "text", department: "text" });

module.exports = mongoose.model("Course", courseSchema);
