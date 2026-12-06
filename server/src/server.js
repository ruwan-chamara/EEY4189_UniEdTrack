import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

import myCourseRouter from './routes/myCourse.js';

const app = express();
app.use(express.json());
app.use(cors());

connectDB();

app.use('/', authRoutes);
app.use('/api/my-courses', myCourseRouter)

app.listen(3001, () => {
    console.log("Server is running");
});