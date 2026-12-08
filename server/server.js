const { searchCourses } = require("./controllers/courseSearchControl");
const express = require("express");
const cors = require("cors");
const { connectDB } = require("./db");

const app = express();

app.use(express.json());
app.use(cors());

// test route to check the server is running
app.get("/", (req, res) => {
  res.json({ message: "Easy Enlist API is running" });
});

// routes go here
// Retrieve course information from MongoDB for the frontend.
app.get("/api/courses", searchCourses);

async function start() {
  try {
    await connectDB();
    app.listen(9000, () => {
      console.log("Server running on http://localhost:9000");
    });
  } catch (error) {
    console.log("Could not start server:", error.message);
  }
}

start();