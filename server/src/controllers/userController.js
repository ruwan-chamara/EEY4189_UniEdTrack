// Import User model
const User = require("../models/User");

// Fields that are safe to show in API responses
const safeFields = "name email studentId role department status createdAt updatedAt";

// CREATE USER
const createUser = async (req, res) => {
  try {
    // Get user details from request
    const { name, email, studentId, role, department, status } = req.body;

    // Check required fields
    if (!name || !email || !role) {
      return res.status(400).json({
        message: "Name, email and role are required.",
      });
    }

    // Check whether email already exists
    const existingEmail = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingEmail) {
      return res.status(409).json({
        message: "Email already exists.",
      });
    }

    // Check student ID if provided
    if (studentId) {
      const existingStudent = await User.findOne({ studentId });

      if (existingStudent) {
        return res.status(409).json({
          message: "Student ID already exists.",
        });
      }
    }

    // Save the new user
    const user = await User.create({
      name,
      email,
      studentId: studentId || undefined,
      role,
      department,
      status,
    });

    res.status(201).json({
      message: "User created successfully.",
      user,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to create user.",
      error: error.message,
    });
  }
};

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    // Retrieve users without password hashes
    const users = await User.find()
      .select(safeFields)
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve users.",
    });
  }
};

// GET ONE USER
const getUserById = async (req, res) => {
  try {
    // Find user without password hashes
    const user = await User.findById(req.params.id)
      .select(safeFields);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.status(200).json({ user });
  } catch (error) {
    res.status(400).json({
      message: "Invalid user ID.",
    });
  }
};

// UPDATE USER
const updateUser = async (req, res) => {
  try {
    // Allow only these fields to be updated
    const updates = {};

    const allowedFields = [
      "name",
      "email",
      "studentId",
      "role",
      "department",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Convert email to lowercase
    if (updates.email) {
      updates.email = updates.email.toLowerCase();
    }

    // Update user in MongoDB
    const user = await User.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).select(safeFields);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.status(200).json({
      message: "User updated successfully.",
      user,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update user.",
      error: error.message,
    });
  }
};

// DELETE USER
const deleteUser = async (req, res) => {
  try {
    // Find and delete user
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    res.status(200).json({
      message: "User deleted successfully.",
    });
  } catch (error) {
    res.status(400).json({
      message: "Invalid user ID.",
    });
  }
};

// Export controller functions
module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
