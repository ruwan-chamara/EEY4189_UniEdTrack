require("dotenv").config();
const { connectDB, disconnectDB } = require("../config/db");
const { seedIfEmpty } = require("./seedData");

async function run() {
  try {
    await connectDB();
    await seedIfEmpty();
    console.log("Database seed completed successfully.");
  } catch (err) {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
