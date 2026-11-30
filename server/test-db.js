// run with: npm run test:db
const { client, connectDB } = require("./db");
const { getRemainingRequired, checkPrereqs } = require("./utils/requirements");

async function test() {
  try {
    await connectDB();

    const needed = await getRemainingRequired("S002");
    console.log("S002 still needs:", needed.map((c) => c.courseId));

    console.log("S001 -> ICSI213:", await checkPrereqs("S001", "ICSI213")); // should be false
    console.log("S002 -> ICSI213:", await checkPrereqs("S002", "ICSI213")); // should be true
    console.log("S003 -> ICSI404:", await checkPrereqs("S003", "ICSI404")); // false, got a D in 333
    console.log("S001 -> ICSI210 + MATH112:", await checkPrereqs("S001", "ICSI210", ["MATH112"])); // true
  } catch (error) {
    console.log("Test failed:", error.message);
  } finally {
    await client.close();
  }
}

test();
