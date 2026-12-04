const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const issueRoutes = require("./routes/issues");
const cors = require("cors");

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

app.listen(process.env.PORT || 5001,()=>{
    console.log("Server start on PORT:5001");
})