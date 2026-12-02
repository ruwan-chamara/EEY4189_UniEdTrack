const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/student');
        console.log("Connection success");
    } catch (err) {
        console.log(err);
    }
};

module.exports = connectDB;