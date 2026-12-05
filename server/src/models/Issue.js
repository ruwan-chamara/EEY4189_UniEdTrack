const mongoose = require("mongoose");

//Schema for each reply inside the discussion thread
const commentSchema = new mongoose.Schema({
  authorName: { type: String, default: "User", trim: true },
  authorRole: {
    type: String,
    enum: ["Student", "Lecturer"],
    default: "Student",
  },
  text: { type: String, required: true, trim: true },
  //automatically record when the reply was created
  createdAt: { type: Date, default: Date.now },
});

//Schema for each main issue thread 
const issueSchema = new mongoose.Schema({
  // Role tag (student or lecturer)
  authorRole: {
    type: String,
    enum: ["Student", "Lecturer"],
    default: "Student",
  },
  name: { type: String, default: "User", trim: true },
  course: { type: String, default: "", trim: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  //list of replies to the issue
  comments: [ commentSchema ],
  }, 
  //to state the time of creation automatically
  { timestamps: true }
);


const IssueModel = mongoose.model("issues", issueSchema);

module.exports = IssueModel;