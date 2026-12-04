const HelpGuide = require("../models/HelpGuide");
const SupportTicket = require("../models/SupportTicket");
const Notification = require("../models/Notification");

async function listGuides(req, res, next) {
  try {
    const guides = await HelpGuide.find().sort({ createdAt: 1 }).lean();
    return res.json({ guides });
  } catch (err) {
    return next(err);
  }
}

async function getGuideBySlug(req, res, next) {
  try {
    const guide = await HelpGuide.findOne({
      slug: req.params.slug.toLowerCase(),
    }).lean();
    if (!guide) {
      return res.status(404).json({ message: "Guide not found" });
    }
    return res.json({ guide });
  } catch (err) {
    return next(err);
  }
}

async function listSupportTickets(req, res, next) {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const tickets = await SupportTicket.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ tickets });
  } catch (err) {
    return next(err);
  }
}

async function createSupportTicket(req, res, next) {
  try {
    const { subject, category, priority, description } = req.body;
    if (!subject || !description) {
      return res
        .status(400)
        .json({ message: "Subject and description are required" });
    }

    const ticket = await SupportTicket.create({
      subject: subject.trim(),
      category: category || "Technical",
      priority: priority || "Medium",
      description: description.trim(),
      status: "Open",
      submittedBy: req.user?.name || "System Administrator",
    });

    if (ticket.priority === "High") {
      await Notification.create({
        title: `High Priority Support Issue: ${ticket.subject}`,
        message: ticket.description,
        severity: "high",
        isRead: false,
        occurredAt: new Date(),
      });
    }

    return res.status(201).json({ ticket });
  } catch (err) {
    return next(err);
  }
}

async function updateSupportTicket(req, res, next) {
  try {
    const { status, priority, resolutionNote } = req.body;
    const update = {};
    if (status !== undefined) update.status = status;
    if (priority !== undefined) update.priority = priority;
    if (resolutionNote !== undefined) update.resolutionNote = resolutionNote;

    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    ).lean();

    if (!ticket) {
      return res.status(404).json({ message: "Support ticket not found" });
    }
    return res.json({ ticket });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listGuides,
  getGuideBySlug,
  listSupportTickets,
  createSupportTicket,
  updateSupportTicket,
};
