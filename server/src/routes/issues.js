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

module.exports = router;