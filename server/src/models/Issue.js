const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema({
  // Role tag (student or lecturer)
  authorRole: {
    type: String,
    enum: ["Student", "Lecturer"],
    default: "Student",
  },
  name: { type: String, required: true, trim: true },
  course: { type: String, default: "", trim: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  //list of replies to the issue
  comments: [ commentSchema ],
  }, 
  //to state the time of creation automatically
  { timestamps: true }
);

const commentSchema = new mongoose.Schema({
  authorName: { type: String, required: true, trim: true },
  authorRole: {
    type: String,
    enum: ["Student", "Lecturer"],
    default: "Student",
  },
  text: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
});

const IssueModel = mongoose.model("issues", issueSchema);

module.exports = IssueModel;