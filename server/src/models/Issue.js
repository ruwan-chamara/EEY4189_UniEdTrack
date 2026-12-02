const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema({
  studentName: { type: String, required: true, trim: true },
  studentEmail: { type: String, trim: true, default: "" },
  course: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ["open", "closed"],
    default: "open",
  },
  description: { type: String, required: true, trim: true },

  
});

const IssueModel = mongoose.model("issues", issueSchema);

module.exports = IssueModel;