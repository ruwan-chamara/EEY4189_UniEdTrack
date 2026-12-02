const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config()

const app = express();
app.use(express.json());

connectDB()

app.get("/", (req, res) => {
  res.json({ message: "UniEdTrack server running" });
});

app.listen(5001,()=>{
    console.log("Server start on PORT:5001");
})

