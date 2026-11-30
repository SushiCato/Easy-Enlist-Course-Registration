// Quick check that the seed + helpers work: npm run test:db
const mongoose = require("mongoose");
const connectDB = require("./db");
const { getRemainingRequired, checkPrereqs } = require("./utils/requirements");

(async () => {
  await connectDB();
  console.log("S002 still needs:", (await getRemainingRequired("S002")).map((c) => c.courseId));
  console.log("S001 -> ICSI213:", await checkPrereqs("S001", "ICSI213"));  // not eligible (no ICSI201)
  console.log("S002 -> ICSI213:", await checkPrereqs("S002", "ICSI213"));  // eligible
  console.log("S003 -> ICSI404:", await checkPrereqs("S003", "ICSI404"));  // not eligible (D in ICSI333)
  console.log("S001 -> ICSI210 w/ MATH112 this term:", await checkPrereqs("S001", "ICSI210", ["MATH112"])); // coreq ok
  await mongoose.disconnect();
})();
