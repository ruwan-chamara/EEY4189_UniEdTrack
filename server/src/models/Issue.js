const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema({
  // Role tag (student or lecturer)
  authorRole: {
    type: String,
    enum: ["student", "lecturer"],
    default: "student",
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

const IssueModel = mongoose.model("issues", issueSchema);

module.exports = IssueModel;