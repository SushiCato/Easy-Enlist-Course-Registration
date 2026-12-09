// BEFORE running:  1) node seed.js   2) node server.js (in another terminal)
// Tests change the data, so re-seed before every run.
const { client, db, connectDB } = require("./db");

// These tests already require direct access to an isolated, seeded test database.
const { createSession } = require("./accounts");
const BASE = "http://localhost:9000/api/registrations";
let pass = 0;
let fail = 0;

async function call(method, path, student, body) {
  const headers = { "Content-Type": "application/json" };
  if (student) {
    const record = await db.collection("students").findOne({ studentId: student });
    if (record) headers.Authorization = "Bearer " + await createSession(record);
  }
  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

function check(name, r, status, code, extraOk = true) {
  const ok = r.status === status && (!code || r.data.code === code) && extraOk;
  if (ok) {
    pass++;
    console.log("PASS  " + name);
  } else {
    fail++;
    console.log("FAIL  " + name);
    console.log("      got " + r.status + " " + JSON.stringify(r.data));
  }
}

async function run() {
  await connectDB(); // used below to set up a couple of test situations directly in the db

  // --- bad requests ---
  check("no login header", await call("POST", "/", null, { classNbr: "1010" }), 401);
  check("missing classNbr", await call("POST", "/", "S001", {}), 400, "BAD_REQUEST");
  check("unknown student", await call("POST", "/", "S999", { classNbr: "1010" }), 401);
  check("unknown section", await call("POST", "/", "S001", { classNbr: "9999" }), 404, "SECTION_NOT_FOUND");

  // --- prereqs ---
  check("S001 -> ICSI213 (no prereq)", await call("POST", "/", "S001", { classNbr: "1020" }), 422, "PREREQ_NOT_MET");

  // enrolling in ICSI201 must NOT count as having completed it
  let r = await call("POST", "/", "S001", { classNbr: "1001", linkedClassNbr: "1002" });
  check("S001 registers ICSI201 + lab", r, 201);
  check("S001 -> ICSI213 while only enrolled in 201", await call("POST", "/", "S001", { classNbr: "1020" }), 422, "PREREQ_NOT_MET");

  // --- lab / discussion rules ---
  check("S002 lecture without lab", await call("POST", "/", "S002", { classNbr: "1001" }), 422, "LAB_REQUIRED");
  check("S002 bad lab number", await call("POST", "/", "S002", { classNbr: "1001", linkedClassNbr: "9999" }), 422, "INVALID_LINKED_SECTION");
  check("S002 lab 1002 without lecture", await call("POST", "/", "S002", { classNbr: "1002" }), 422, "LECTURE_REQUIRED");

  r = await call("POST", "/", "S002", { classNbr: "1001", linkedClassNbr: "1002" });
  check("S002 registers 1001 + 1002", r, 201, null, JSON.stringify(r.data.enrolled) === '["1001","1002"]');
  check("S002 registers 1001 again", await call("POST", "/", "S002", { classNbr: "1001", linkedClassNbr: "1002" }), 409, "ALREADY_REGISTERED");

  // registering a lab by itself (the "pick a replacement lab" case):
  // put S005 in lecture 1001 directly in the db, then register only the lab
  await db.collection("enrollments").insertOne({
    enrollmentId: "TEST-S005-1001",
    studentId: "S005",
    classNbr: "1001",
    enrollDate: new Date(),
    status: "Enrolled",
  });
  check("S005 picks lab 1003 (already in lecture)", await call("POST", "/", "S005", { classNbr: "1003" }), 201);
  check("S005 picks a second lab", await call("POST", "/", "S005", { classNbr: "1002" }), 409, "ALREADY_REGISTERED");

  // --- time conflicts ---
  check("S003 MATH220 vs ICSI210 (TTh 9:00)", await call("POST", "/", "S003", { classNbr: "2020" }), 409, "TIME_CONFLICT");
  check("S005 MATH367 vs ICSI213 (MW 13:30)", await call("POST", "/", "S005", { classNbr: "2030" }), 409, "TIME_CONFLICT");

  // --- full section ---
  check("S004 already holds the only seat in 1090", await call("POST", "/", "S004", { classNbr: "1090" }), 409, "ALREADY_REGISTERED");
  // give S002 the ICSI333 prereq directly in the db so the seat check is what fails
  await db.collection("completed_courses").updateOne(
    { studentId: "S002", courseId: "ICSI333" },
    { $set: { grade: "B", term: "Fall 2025" } },
    { upsert: true }
  );
  check("S002 -> ICSI424 (full)", await call("POST", "/", "S002", { classNbr: "1090" }), 409, "SECTION_FULL");

  console.log("\n" + pass + " passed, " + fail + " failed");
}

run()
  .catch((e) => console.log("Test script crashed:", e.message))
  .finally(() => client.close());