import mongoose from 'mongoose';

// Establishes a connection to the MongoDB database
export async function connectDB() {

  // Check whether the MongoDB connection string is available
  if (!process.env.MONGO_URI) {
  throw new Error('MONGO_URI is not defined in environment variables');
  }

  // Connect to MongoDB using the connection string from environment variables
  await mongoose.connect(process.env.MONGO_URI);

  // Log a confirmation message along with the connected database name
  console.log('MongoDB connected', mongoose.connection.name);
}