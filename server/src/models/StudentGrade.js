const mongoose = require("mongoose");

const studentGradeSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, "Student ID is required"],
      trim: true,
      index: true,
    },
    studentName: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    courseCode: {
      type: String,
      required: [true, "Course code is required"],
      uppercase: true,
      trim: true,
    },
    courseName: {
      type: String,
      trim: true,
      default: "",
    },
    credits: {
      type: Number,
      required: true,
      min: 1,
      default: 3,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    grade: {
      type: String,
      enum: ["A", "B", "C", "D", "F"],
      required: true,
    },
    gradePoint: {
      type: Number,
      required: true,
      min: 0,
      max: 4,
    },
    semester: {
      type: String,
      default: "2024/25 Semester 1",
    },
  },
  { timestamps: true }
);

studentGradeSchema.index({ studentId: 1, courseCode: 1 }, { unique: true });

module.exports = mongoose.model("StudentGrade", studentGradeSchema);
