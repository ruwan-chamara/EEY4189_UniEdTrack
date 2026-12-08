// Import Mongoose to connect to MongoDB
const mongoose = require("mongoose");

export async function connectDB() {
  await mongoose.connect(
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/uniedtrack'
  );
  console.log('MongoDB connected');
}

export default connectDB;
