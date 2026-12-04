const Notification = require("../models/Notification");

async function listNotifications(req, res, next) {
  try {
    const { severity, unreadOnly } = req.query;
    const filter = {};
    if (severity) filter.severity = severity;
    if (unreadOnly === "true") filter.isRead = false;

    const notifications = await Notification.find(filter)
      .sort({ occurredAt: -1, createdAt: -1 })
      .lean();
    return res.json({ notifications });
  } catch (err) {
    return next(err);
  }
}

async function createNotification(req, res, next) {
  try {
    const { title, message, severity } = req.body;
    const notification = await Notification.create({
      title,
      message,
      severity: severity || "low",
      isRead: false,
      occurredAt: new Date(),
    });
    return res.status(201).json({ notification });
  } catch (err) {
    return next(err);
  }
}

async function markNotificationRead(req, res, next) {
  try {
    const { id } = req.params;
    const isRead = req.body?.isRead !== undefined ? Boolean(req.body.isRead) : true;
    const notification = await Notification.findByIdAndUpdate(
      id,
      { $set: { isRead } },
      { new: true }
    ).lean();

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }
    return res.json({ notification });
  } catch (err) {
    return next(err);
  }
}

async function markAllNotificationsRead(req, res, next) {
  try {
    const result = await Notification.updateMany(
      { isRead: false },
      { $set: { isRead: true } }
    );
    return res.json({
      message: "All notifications marked as read",
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteNotification(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await Notification.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ message: "Notification not found" });
    }
    return res.json({ message: "Notification deleted", id });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listNotifications,
  createNotification,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
