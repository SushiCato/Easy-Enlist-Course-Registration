const { searchCourses } = require("./controllers/courseSearchControl");
const express = require("express");
const accounts = require("./accounts");
const { connectDB } = require("./db");
const { register, registerCart } = require("./controllers/registrationControl");
const { drop, previewDrop } = require("./controllers/dropControl");
const { errorHandler } = require("./errors");
const app = express();

app.use(express.json());
// test route to check the server is running
app.get("/", (req, res) => {
  res.json({ message: "Easy Enlist API is running" });
});

app.get("/api/catalog", accounts.catalog);
app.post("/api/signup", accounts.signup);
app.post("/api/login", accounts.login);
app.use("/api", accounts.authenticate);
app.post("/api/logout", accounts.logout);
app.put("/api/account/programs", accounts.savePrograms);
app.put("/api/history/:courseId", accounts.changeHistory);
app.delete("/api/history/:courseId", accounts.changeHistory);
app.get("/api/courses", searchCourses);
app.post("/api/registrations/cart", registerCart);
app.post("/api/registrations", register);
app.get("/api/registrations/:classNbr/drop-preview", previewDrop);
app.delete("/api/registrations/:classNbr", drop);

// must stay below every route
app.use(errorHandler);

async function start() {
  await connectDB();
  await accounts.initializeAccounts();
  return new Promise((resolve, reject) => {
    const server = app.listen(9000, process.env.EASY_ENLIST_HOST, () => {
      console.log("Server running on http://localhost:9000");
      resolve(server);
    });
    server.once("error", reject);
  });
}

if (require.main === module) {
  start().catch(error => { console.error("Could not start server:", error.message); process.exit(1); });
}
module.exports = { start };
