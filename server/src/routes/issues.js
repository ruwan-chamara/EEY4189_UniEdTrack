const express = require("express");
const Issue = require("../models/Issue");

const router = express.Router();

// GET / -> List all issues (newest first)
router.get("/", async (req, res) => {
  try {
    const issues = await Issue.find().sort({ createdAt: -1 });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: "Failed to load issues." });
  }
});

// POST /api/issues -> Save a new issue
router.post("/", async (req, res) => {
  try {
    const { studentName, studentEmail, course, title, description } = req.body;

    if (!studentName || !studentName.trim()) {
      return res.status(400).json({ message: "Student name is required." });
    }
    if (!course || !course.trim()) {
      return res.status(400).json({ message: "Course is required." });
    }

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Title is required." });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({ message: "Description is required." });
    }

    const issue = await Issue.create({
      studentName: studentName.trim(),
      studentEmail: studentEmail ? studentEmail.trim() : "",
      course: course.trim(),
      title: title.trim(),
      description: description.trim(),
      status: "open",
    });

    res.status(201).json(issue);
  } catch (err) {
    res.status(400).json({ message: "Could not create issue." });
  }
});

module.exports = router;