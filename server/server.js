require("dotenv").config();
const { connectDB, disconnectDB } = require("./src/config/db");
const { createApp } = require("./src/app");
const { seedIfEmpty } = require("./src/utils/seedData");

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  try {
    await connectDB();
    await seedIfEmpty();

    const app = createApp();
    const server = app.listen(PORT, () => {
      console.log(`UniEdTrack backend listening on http://localhost:${PORT}`);
    });

    const shutdown = async () => {
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
