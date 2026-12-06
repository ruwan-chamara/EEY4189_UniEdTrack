// Import Express
const express = require("express");

// Create a router
const router = express.Router();

// Import User Controller functions
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

// Add a new user
router.post("/", createUser);

// Get all users
router.get("/", getAllUsers);

// Get one user by ID
router.get("/:id", getUserById);

// Update a user
router.put("/:id", updateUser);

// Delete a user
router.delete("/:id", deleteUser);

// Export the router
module.exports = router;
