const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema({
  authorRole: {
    type: String,
    enum: ["student", "lecturer"],
    default: "student",
  },
  name: { type: String, required: true, trim: true },
  course: { type: String, default: "", trim: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  comments: [
      {
        authorName: { type: String, default: "User" },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const IssueModel = mongoose.model("issues", issueSchema);

module.exports = IssueModel;