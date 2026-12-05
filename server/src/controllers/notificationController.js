
// Import the Notification model to manage notification data in MongoDB
const Notification = require("../models/Notification");


// Get all notifications with optional filters
async function listNotifications(req, res, next) {
  try {
    // Get severity and unreadOnly values from the URL query parameters
    const { severity, unreadOnly } = req.query;

    // Create an empty filter object
    const filter = {};

    // Filter notifications by severity if a severity value is provided
    if (severity) {
      filter.severity = severity;
    }

    // If unreadOnly is "true", display only unread notifications
    if (unreadOnly === "true") {
      filter.isRead = false;
    }

    // Find notifications matching the filter conditions
    const notifications = await Notification.find(filter)

      // Sort notifications by occurredAt first (newest first)
      // If occurredAt is the same, sort by createdAt (newest first)
      .sort({ occurredAt: -1, createdAt: -1 })

      // Return plain JavaScript objects instead of Mongoose documents
      .lean();

    // Send the notification list to the frontend as a JSON response
    return res.json({ notifications });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Create a new notification
async function createNotification(req, res, next) {
  try {
    // Get notification details from the frontend request body
    const { title, message, severity } = req.body;

    // Create and save a new notification in the database
    const notification = await Notification.create({

      // Set the notification title
      title,

      // Set the notification message
      message,

      // Set the severity provided by the user
      // If no severity is provided, use "low" as the default
      severity: severity || "low",

      // Mark the new notification as unread
      isRead: false,

      // Store the current date and time
      occurredAt: new Date(),
    });

    // Return the newly created notification
    // HTTP status 201 means the resource was successfully created
    return res.status(201).json({ notification });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Mark a single notification as read or unread
async function markNotificationRead(req, res, next) {
  try {
    // Get the notification ID from the URL parameters
    const { id } = req.params;

    // Check whether the frontend provided an isRead value
    // If provided, convert it into a Boolean value
    // If not provided, mark the notification as read by default
    const isRead = req.body?.isRead !== undefined
      ? Boolean(req.body.isRead)
      : true;

    // Find the notification using its ID and update its read status
    const notification = await Notification.findByIdAndUpdate(

      id, // ID of the notification to update

      // Update the isRead field with the new value
      { $set: { isRead } },

      {
        new: true // Return the updated notification
      }
    ).lean();

    // Check whether the notification exists
    if (!notification) {
      // Return a 404 error if the notification is not found
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    // Return the updated notification to the frontend
    return res.json({ notification });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Mark all unread notifications as read
async function markAllNotificationsRead(req, res, next) {
  try {
    // Find all notifications that are currently unread
    // Update their isRead field to true
    const result = await Notification.updateMany(
      { isRead: false },

      // Change the read status of all matching notifications
      { $set: { isRead: true } }
    );

    // Return a success message and the number of updated notifications
    return res.json({
      message: "All notifications marked as read",

      // Number of documents that were successfully modified
      modifiedCount: result.modifiedCount,
    });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Delete a notification using its MongoDB ID
async function deleteNotification(req, res, next) {
  try {
    // Get the notification ID from the URL parameters
    const { id } = req.params;

    // Find the notification using its ID and delete it from the database
    const deleted = await Notification.findByIdAndDelete(id).lean();

    // Check whether a notification was deleted
    if (!deleted) {
      // Return a 404 error if the notification does not exist
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    // Return a success message and the deleted notification ID
    return res.json({
      message: "Notification deleted",
      id
    });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Export all notification controller functions
// These functions can be used in the notification route file
module.exports = {
  listNotifications,
  createNotification,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
};
