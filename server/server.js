const { searchCourses } = require("./controllers/courseSearchControl");
const express = require("express");
const cors = require("cors");
const { connectDB } = require("./db");
const { register } = require("./controllers/registrationControl");
const { drop } = require("./controllers/dropControl");
const { errorHandler } = require("./errors");
const app = express();

app.use(express.json());
app.use(cors());

// TEMPORARY mock login. Send header:  x-student-id: S003
function mockLogin(req, res, next) {
  req.user = { studentId: req.header("x-student-id") };
  next();
}

// test route to check the server is running
app.get("/", (req, res) => {
  res.json({ message: "Easy Enlist API is running" });
});

// routes go here currently mockLogin update later
app.post("/api/registrations", mockLogin, register);
app.delete("/api/registrations/:classNbr", mockLogin, drop);

// must stay below every route
app.use(errorHandler);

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