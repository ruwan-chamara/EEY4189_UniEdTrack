import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import myCourseRouter from "./routes/myCourse.js";
import studentRoutes from "./routes/studentRoutes.js";
import userRoutes from "./routes/userRoutes.js";

// Import database connection
const connectDB = require("./config/db");

// Import User routes
const userRoutes = require("./routes/userRoutes");

// Create Express application
const app = express();

// Allow frontend requests
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/my-courses", myCourseRouter);
app.use("/api/students", studentRoutes);
app.use("/api/users", userRoutes);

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
