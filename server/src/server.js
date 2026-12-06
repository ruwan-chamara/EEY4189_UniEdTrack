import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import issueRoutes from './routes/issues.js';


dotenv.config()

const app = express();

app.use(cors());
app.use(express.json());

connectDB()

app.get("/", (req, res) => {
  res.json({ message: "UniEdTrack server running" });
});

//if the request is to /api/issues, use the issueRoutes
app.use("/api/issues", issueRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server start on PORT:${PORT}`);
});