// Import Mongoose to connect to MongoDB
const mongoose = require("mongoose");

// Connect to MongoDB Atlas
const connectDB = async () => {
  try {
    // Read the MongoDB connection string from .env
    const connection = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    // Display the connection error
    console.error("MongoDB connection failed:", error.message);

    // Stop the server if the database connection fails
    process.exit(1);
  }
};

// Export the database connection function
module.exports = connectDB;
