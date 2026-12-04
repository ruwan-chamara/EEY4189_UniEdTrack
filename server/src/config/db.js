const mongoose = require("mongoose");

let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI, or spin up an in-memory MongoDB
 * instance when USE_MEMORY_DB=true (useful for local demos/testing without mongod).
 */
async function connectDB(uriOverride) {
  let uri = uriOverride || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/uniedtrack";

  if (!uriOverride && process.env.USE_MEMORY_DB === "true") {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log("Started in-memory MongoDB server:", uri);
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = {
  connectDB,
  disconnectDB,
};
