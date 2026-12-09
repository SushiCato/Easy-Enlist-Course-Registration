// run with: node test-drop.js
// BEFORE running:  1) node seed.js   2) node server.js (in another terminal)
// Tests change the data, so re-seed before every run.
const { client, db, connectDB } = require("./db");

// These tests already require direct access to an isolated, seeded test database.
const { createSession } = require("./accounts");
const BASE = "http://localhost:9000/api/registrations";
let pass = 0;
let fail = 0;

async function drop(classNbr, student) {
  const headers = {};
  if (student) {
    const record = await db.collection("students").findOne({ studentId: student });
    if (record) headers.Authorization = "Bearer " + await createSession(record);
  }
  const res = await fetch(BASE + "/" + classNbr, { method: "DELETE", headers });
  return { status: res.status, data: await res.json() };
}

function report(name, ok, detail) {
  if (ok) {
    pass++;
    console.log("PASS  " + name);
  } else {
    fail++;
    console.log("FAIL  " + name);
    if (detail) console.log("      got " + detail);
  }
}

function check(name, r, status, code, extraOk = true) {
  const ok = r.status === status && (!code || r.data.code === code) && extraOk;
  report(name, ok, r.status + " " + JSON.stringify(r.data));
}

let n = 0;
async function enroll(studentId, classNbr) {
  n++;
  await db.collection("enrollments").insertOne({
    enrollmentId: "TEST-D" + n,
    studentId,
    classNbr,
    enrollDate: new Date(),
    status: "Enrolled",
  });
}

const sorted = (arr) => JSON.stringify([...arr].sort());

async function run() {
  await connectDB();

  // --- error cases ---
  check("no login header", await drop("1010", null), 401);
  check("unknown section", await drop("9999", "S003"), 404, "SECTION_NOT_FOUND");
  check("S001 drops a class they aren't in", await drop("1010", "S001"), 404, "NOT_REGISTERED");

  // --- basic drop ---
  let r = await drop("1010", "S003");
  check("S003 drops 1010", r, 200, null, sorted(r.data.dropped) === '["1010"]');
  check("S003 drops 1010 again", await drop("1010", "S003"), 404, "NOT_REGISTERED");
  check("S003 drops 1020 (already Dropped in seed)", await drop("1020", "S003"), 404, "NOT_REGISTERED");

  // --- seat gets freed, row is kept ---
  check("S004 drops the only seat in 1090", await drop("1090", "S004"), 200);
  const row = await db.collection("enrollments").findOne({ enrollmentId: "E004" });
  report("dropped row is kept with status Dropped + dropDate", !!row && row.status === "Dropped" && !!row.dropDate, JSON.stringify(row));
  const taken = await db.collection("enrollments").countDocuments({ classNbr: "1090", status: "Enrolled" });
  report("seat in 1090 is free again", taken === 0, "enrolled count = " + taken);

  // --- dropping a lab: warning + options ---
  await enroll("S002", "1001");
  await enroll("S002", "1002");
  r = await drop("1002", "S002");
  const opts = r.data.needsLinkedSection ? r.data.needsLinkedSection.options.map((o) => o.classNbr) : [];
  check("S002 drops lab 1002 (warning + other lab offered)", r, 200, null, !!r.data.warning && opts.includes("1003") && !opts.includes("1002"));
  r = await drop("1001", "S002");
  check("S002 then drops lecture 1001 (lab already gone)", r, 200, null, sorted(r.data.dropped) === '["1001"]');

  // --- dropping a lecture: its lab goes too ---
  await enroll("S001", "1001");
  await enroll("S001", "1003");
  r = await drop("1001", "S001");
  check("S001 drops lecture 1001 (lab 1003 goes too)", r, 200, null, sorted(r.data.dropped) === '["1001","1003"]' && !r.data.warning);

  // --- discussion works the same way ---
  await enroll("S005", "1060");
  await enroll("S005", "1061");
  r = await drop("1060", "S005");
  check("S005 drops 1060 (discussion 1061 goes too)", r, 200, null, sorted(r.data.dropped) === '["1060","1061"]');

  // --- lab dropped when not in the lecture: no warning ---
  await enroll("S004", "1002");
  r = await drop("1002", "S004");
  check("S004 drops a lab but isn't in the lecture (no warning)", r, 200, null, !r.data.warning && !r.data.needsLinkedSection);

  console.log("\n" + pass + " passed, " + fail + " failed");
}

run()
  .catch((e) => console.log("Test script crashed:", e.message))
  .finally(() => client.close());