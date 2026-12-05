// Import Mongoose to create the MongoDB schema and model.
const mongoose = require("mongoose");

// Create the schema for storing course information.
const courseSchema = new mongoose.Schema(
  {
    // Store the unique course code.
    courseCode: {
      type: String,
      required: [true, "Course code is required"], // Course code is mandatory.
      unique: true, // Prevent duplicate course codes.
      uppercase: true, // Automatically convert the course code to uppercase.
      trim: true, // Remove unnecessary spaces.
    },

    // Store the course name.
    courseName: {
      type: String,
      required: [true, "Course name is required"], // Course name is mandatory.
      trim: true,
    },

    // Store the ID of the coordinator assigned to this course.
    coordinatorId: {
      type: mongoose.Schema.Types.ObjectId, // MongoDB document ID.
      ref: "User", // References the User model.
      default: null, // No coordinator ID by default.
    },

    // Store the coordinator's name.
    coordinatorName: {
      type: String,
      required: [true, "Coordinator is required"],
      trim: true,
    },

    // Store the number of students enrolled in the course.
    studentCount: {
      type: Number,
      default: 0, // Default student count is zero.
      min: [0, "Student count cannot be negative"], // Prevent negative values.
    },

    // Store the department offering the course.
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
      default: "Computer Engineering", // Default department.
    },

    // Store the academic semester.
    semester: {
      type: String,
      required: [true, "Semester is required"],
      trim: true,
      default: "2024/25 Semester 1", // Default semester.
    },

    // Store the number of credits for the course.
    credits: {
      type: Number,
      default: 3, // Default course credits.
      min: [1, "Credits must be at least 1"], // Credits cannot be below one.
    },

    // Store the current course status.
    status: {
      type: String,
      enum: ["Active", "Archived"], // Only these two values are allowed.
      default: "Active", // New courses are active by default.
    },
  },

  // Automatically create createdAt and updatedAt fields.
  { timestamps: true }
);

// Create a text index to support text searches across course information.
courseSchema.index({
  courseCode: "text",
  courseName: "text",
  coordinatorName: "text",
  department: "text"
});

// Create and export the Course model using the schema.
module.exports = mongoose.model("Course", courseSchema);
