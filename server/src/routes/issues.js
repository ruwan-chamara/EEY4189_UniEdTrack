const express = require("express");
const Issue = require("../models/Issue");

const router = express.Router();

// Helper to normalize role safely to either "Lecturer" or "Student"
function normalizeRole(role) {
  return role === "Lecturer" ? "Lecturer" : "Student";
}

// GET /api/issues -> List all issues (newest first)
router.get("/", async (req, res) => {
  try {
    const issues = await Issue.find().sort({ createdAt: -1 });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: "Failed to load issues." });
  }
});

// POST /api/issues -> validate fields and create a new issue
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
    });

    res.status(201).json(issue);
  } catch (err) {
    res.status(400).json({ message: "Could not create issue." });
  }
});

// POST /api/issues/:id/comments -> Add a reply with author name and automatic timestamp
router.post("/:id/comments", async (req, res) => {
  try {
    const { authorName, text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Reply text is required." });
    }
    
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: "Issue not found." });
    }

    issue.comments.push({
      authorName: authorName && authorName.trim() ? authorName.trim() : "User",
      text: text.trim(),
      createdAt: new Date(),
    });

    await issue.save();
    res.status(201).json(issue);
  } catch (err) {
    res.status(400).json({ message: "Could not add reply." });
  }
});
module.exports = router;