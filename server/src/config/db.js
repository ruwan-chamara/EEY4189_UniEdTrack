// Import Mongoose to connect to MongoDB
const mongoose = require("mongoose");

export const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://localhost:27017/student");
        console.log("Connection success");
    } catch (err) {
        console.log(err);
    }
};

export default connectDB;
