
// Import bcryptjs to securely hash user passwords
const bcrypt = require("bcryptjs");

// Import the User model to manage user data in MongoDB
const User = require("../models/User");

// Import sanitizeUser to remove sensitive information from user data
const { sanitizeUser } = require("./authController");


// Get all users with optional search and filter options
async function listUsers(req, res, next) {
  try {
    // Get search, role, and status values from URL query parameters
    const { search, role, status } = req.query;

    // Create an empty filter object
    const filter = {};

    // Filter users by role if a role is provided
    if (role) {
      filter.role = role;
    }

    // Filter users by status if a status is provided
    if (status) {
      filter.status = status;
    }

    // Check whether the search field contains a value
    if (search && search.trim()) {

      // Create a case-insensitive regular expression for searching
      const regex = new RegExp(search.trim(), "i");

      // Search across multiple user-related fields
      filter.$or = [
        { name: regex },
        { email: regex },
        { department: regex },
        { role: regex },
      ];
    }

    // Find users matching the search and filter conditions
    const users = await User.find(filter)

      // Exclude passwordHash to protect user passwords
      .select("-passwordHash")

      // Sort users by creation date (newest users first)
      .sort({ createdAt: -1 })

      // Return plain JavaScript objects instead of Mongoose documents
      .lean();

    // Send the user list to the frontend as a JSON response
    return res.json({ users });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Get a single user using their MongoDB ID
async function getUserById(req, res, next) {
  try {
    // Find the user using the ID provided in the URL
    const user = await User.findById(req.params.id)

      // Exclude the passwordHash field for security
      .select("-passwordHash")

      // Return a plain JavaScript object
      .lean();

    // Check whether the requested user exists
    if (!user) {
      // Return a 404 error if the user is not found
      return res.status(404).json({ message: "User not found" });
    }

    // Return the requested user details
    return res.json({ user });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Create a new user account
async function createUser(req, res, next) {
  try {
    // Get user details from the frontend request body
    const {
      name,
      email,
      password,
      role,
      title,
      department,
      status,
      studentId
    } = req.body;

    // Check whether the required name and email fields are provided
    if (!name || !email) {
      // Return a 400 error if required fields are missing
      return res.status(400).json({
        message: "Name and email are required"
      });
    }

    // Use the provided password if available
    // Otherwise, assign the default password "User@123"
    const rawPassword = password && password.trim()
      ? password
      : "User@123";

    // Hash the password using bcrypt
    // The number 10 represents the salt rounds used for hashing
    const passwordHash = await bcrypt.hash(rawPassword, 10);

    // Create and save the new user in the database
    const user = await User.create({

      // Store the user's name
      name,

      // Convert email to lowercase and remove unnecessary spaces
      email: email.toLowerCase().trim(),

      // Store the hashed password instead of the original password
      passwordHash,

      // Set the default role to Student if no role is provided
      role: role || "Student",

      // Set an empty title if no title is provided
      title: title || "",

      // Set the default department if no department is provided
      department: department || "Computer Engineering",

      // Set the default account status to Active
      status: status || "Active",

      // Store the student ID if provided
      // Otherwise, leave the field undefined
      studentId: studentId || undefined,
    });

    // Return the created user after removing sensitive information
    // HTTP status 201 means the user was successfully created
    return res.status(201).json({
      user: sanitizeUser(user)
    });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Update an existing user account
async function updateUser(req, res, next) {
  try {
    // Get updated user details from the frontend request body
    const {
      name,
      email,
      password,
      role,
      title,
      department,
      status,
      studentId
    } = req.body;

    // Find the user using their MongoDB ID
    // Explicitly include passwordHash to allow password updates
    const user = await User.findById(req.params.id)
      .select("+passwordHash");

    // Check whether the user exists
    if (!user) {
      // Return a 404 error if the user is not found
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Update the user's name if a new value is provided
    if (name !== undefined) {
      user.name = name;
    }

    // Update the email if a new value is provided
    // Convert the email to lowercase and remove unnecessary spaces
    if (email !== undefined) {
      user.email = email.toLowerCase().trim();
    }

    // Update the user's role if a new value is provided
    if (role !== undefined) {
      user.role = role;
    }

    // Update the user's title if a new value is provided
    if (title !== undefined) {
      user.title = title;
    }

    // Update the department if a new value is provided
    if (department !== undefined) {
      user.department = department;
    }

    // Update the account status if a new value is provided
    if (status !== undefined) {
      user.status = status;
    }

    // Update the student ID if a new value is provided
    // If an empty value is provided, set it to undefined
    if (studentId !== undefined) {
      user.studentId = studentId || undefined;
    }

    // Check whether a new password has been provided
    if (password && password.trim()) {

      // Hash the new password before saving it
      // This prevents storing the original password in the database
      user.passwordHash = await bcrypt.hash(password, 10);
    }

    // Save all updated user details in the database
    await user.save();

    // Return the updated user after removing sensitive information
    return res.json({
      user: sanitizeUser(user)
    });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Delete a user account using its MongoDB ID
async function deleteUser(req, res, next) {
  try {
    // Check whether the currently signed-in user is trying to delete
    // their own account
    if (req.user && req.user._id.toString() === req.params.id) {

      // Prevent the currently signed-in administrator from deleting
      // their own account
      return res
        .status(400)
        .json({
          message: "You cannot delete the currently signed-in admin account"
        });
    }

    // Find the user by ID and delete their account from the database
    const deleted = await User.findByIdAndDelete(req.params.id).lean();

    // Check whether the user was successfully found and deleted
    if (!deleted) {
      // Return a 404 error if the user does not exist
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Return a success message and the deleted user's ID
    return res.json({
      message: "User deleted successfully",
      id: req.params.id
    });

  } catch (err) {
    // Pass errors to the error-handling middleware
    return next(err);
  }
}


// Export all user controller functions
// These functions can be connected to the user route file
module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
