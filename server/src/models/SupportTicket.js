const mongoose = require("mongoose");

const supportTicketSchema = new mongoose.Schema(
  {
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: ["Technical", "User Access", "GPA & Grades", "Course Setup", "Other"],
      default: "Technical",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved"],
      default: "Open",
    },
    resolutionNote: {
      type: String,
      trim: true,
      default: "",
    },
    submittedBy: {
      type: String,
      trim: true,
      default: "System Administrator",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SupportTicket", supportTicketSchema);
