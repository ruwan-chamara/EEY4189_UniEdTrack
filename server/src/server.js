import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { connectDB } from './config/db.js';
import issueRoutes from './routes/issues.js';
import authRoutes from './routes/auth.js';
import courseRoutes from './routes/courses.js';

if (!process.env.JWT_SECRET) {
  console.error('Set JWT_SECRET in server/.env');
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
//if the request is to /api/issues, use the issueRoutes
app.use("/api/issues", issueRoutes);

app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Something went wrong on the server.',
  });
});

const port = process.env.PORT || 5000;

await connectDB();
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});