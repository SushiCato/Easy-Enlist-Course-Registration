require("dotenv").config();
const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGO_URI);
const db = client.db(process.env.MONGO_DB_NAME || "easyenlist");

async function connectDB() {
  await client.connect();
  console.log("MongoDB connected");
}

module.exports = { client, db, connectDB };
