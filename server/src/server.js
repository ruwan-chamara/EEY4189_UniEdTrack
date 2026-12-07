import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import myCourseRouter from "./routes/myCourse.js";
import studentRoutes from "./routes/studentRoutes.js";

const app = express();

app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api/my-courses", myCourseRouter);
app.use("/api/students", studentRoutes);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(process.env.PORT || 3001, () => {
      console.log("Server is running on port " + (process.env.PORT || 3001));
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();