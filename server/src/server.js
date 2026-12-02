import express from "express"
import {connectDB} from "./config/db.js"
import dotenv from "dotenv"

dotenv.config()

const app = express();
app.use(express.json());

connectDB()

app.listen(5001,()=>{
    console.log("Server start on PORT:5001");
})

