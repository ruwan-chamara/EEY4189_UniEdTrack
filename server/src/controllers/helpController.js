
// Import the HelpGuide model to manage help guide data
const HelpGuide = require("../models/HelpGuide");

// Import the SupportTicket model to manage support tickets
const SupportTicket = require("../models/SupportTicket");

// Import the Notification model to manage system notifications
const Notification = require("../models/Notification");


// Get all help guides
async function listGuides(req, res, next) {
  try {
    // Find all help guides from the database
    // Sort guides by creation date in ascending order (oldest first)
    // lean() returns plain JavaScript objects instead of Mongoose documents
    const guides = await HelpGuide.find()
      .sort({ createdAt: 1 })
      .lean();

    // Send all help guides to the frontend as a JSON response
    return res.json({ guides });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Get a single help guide using its slug
async function getGuideBySlug(req, res, next) {
  try {
    // Find a help guide using the slug received from the URL
    // Convert the slug to lowercase to avoid case-sensitivity issues
    const guide = await HelpGuide.findOne({
      slug: req.params.slug.toLowerCase(),
    }).lean();

    // Check whether the requested guide exists
    if (!guide) {
      // Return a 404 error if the guide is not found
      return res.status(404).json({ message: "Guide not found" });
    }

    // Return the requested help guide
    return res.json({ guide });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Get all support tickets with an optional status filter
async function listSupportTickets(req, res, next) {
  try {
    // Get the ticket status from the URL query parameters
    const { status } = req.query;

    // Create a filter based on the provided status
    // If no status is provided, retrieve all support tickets
    const filter = status ? { status } : {};

    // Find support tickets matching the filter
    // Sort by creation date in descending order (newest first)
    const tickets = await SupportTicket.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    // Send the support ticket list to the frontend
    return res.json({ tickets });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Create a new support ticket
async function createSupportTicket(req, res, next) {
  try {
    // Get support ticket details from the frontend request body
    const { subject, category, priority, description } = req.body;

    // Check whether the required subject and description are provided
    if (!subject || !description) {
      // Return a 400 error if required fields are missing
      return res
        .status(400)
        .json({ message: "Subject and description are required" });
    }

    // Create and save a new support ticket in the database
    const ticket = await SupportTicket.create({

      // Store the subject after removing unnecessary spaces
      subject: subject.trim(),

      // Set the default category to Technical if not provided
      category: category || "Technical",

      // Set the default priority to Medium if not provided
      priority: priority || "Medium",

      // Store the description after removing unnecessary spaces
      description: description.trim(),

      // Set the initial ticket status to Open
      status: "Open",

      // Get the name of the logged-in user
      // If the username is unavailable, use System Administrator
      submittedBy: req.user?.name || "System Administrator",
    });

    // Check whether the newly created ticket has High priority
    if (ticket.priority === "High") {

      // Create a notification for high-priority support tickets
      await Notification.create({
        // Set the notification title using the ticket subject
        title: `High Priority Support Issue: ${ticket.subject}`,

        // Use the ticket description as the notification message
        message: ticket.description,

        // Set the notification severity to high
        severity: "high",

        // Mark the notification as unread
        isRead: false,

        // Store the current date and time
        occurredAt: new Date(),
      });
    }

    // Return the newly created ticket
    // HTTP status 201 means the resource was successfully created
    return res.status(201).json({ ticket });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Update an existing support ticket
async function updateSupportTicket(req, res, next) {
  try {
    // Get updated ticket details from the request body
    const { status, priority, resolutionNote } = req.body;

    // Create an empty object to store the fields that need updating
    const update = {};

    // Update the status only if a new value is provided
    if (status !== undefined) {
      update.status = status;
    }

    // Update the priority only if a new value is provided
    if (priority !== undefined) {
      update.priority = priority;
    }

    // Update the resolution note only if a new value is provided
    if (resolutionNote !== undefined) {
      update.resolutionNote = resolutionNote;
    }

    // Find the support ticket using its MongoDB ID and update it
    const ticket = await SupportTicket.findByIdAndUpdate(
      req.params.id, // ID of the support ticket from the URL

      { $set: update }, // Update only the provided fields

      {
        new: true, // Return the updated ticket instead of the old one
        runValidators: true // Check updated values against model validation rules
      }
    ).lean();

    // Check whether the support ticket exists
    if (!ticket) {
      // Return a 404 error if the ticket is not found
      return res.status(404).json({
        message: "Support ticket not found"
      });
    }

    // Return the updated support ticket to the frontend
    return res.json({ ticket });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Export all controller functions
// These functions can be connected to the application routes
module.exports = {
  listGuides,
  getGuideBySlug,
  listSupportTickets,
  createSupportTicket,
  updateSupportTicket,
};
