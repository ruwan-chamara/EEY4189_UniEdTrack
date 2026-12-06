// Load environment variables
require("dotenv").config();

// Import Express and CORS
const express = require("express");
const cors = require("cors");

// Import database connection
const connectDB = require("./config/db");

// Import User routes
const userRoutes = require("./routes/userRoutes");

// Create Express application
const app = express();

// Allow frontend requests
app.use(cors());

// Read JSON request data
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to UniEdTrack API",
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "UniEdTrack Backend",
    database: "Connected",
  });
});

// Connect User Management routes
app.use("/api/users", userRoutes);

// Start backend server
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`UniEdTrack backend running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
      console.log(`User API: http://localhost:${PORT}/api/users`);
    });
  } catch (error) {
    console.error("Server error:", error.message);
    process.exit(1);
  }
};

// Run the server
startServer();
