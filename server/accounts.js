const crypto = require("node:crypto");
const scrypt = require("node:util").promisify(crypto.scrypt);
const { db, client } = require("./db");
const { RegError } = require("./errors");

const invalid = reason => new RegError("BAD_REQUEST", { reason });
const digest = token => crypto.createHash("sha256").update(token).digest("hex");
const { graduationCredits, categories } = require("./generalEducation");
const publicPrograms = { _id: 0, programId: 1, programName: 1, programType: 1 };

async function initializeAccounts() {
  await db.collection("students").createIndex({ studentId: 1 }, { unique: true });
  await db.collection("completed_courses").createIndex({ studentId: 1, courseId: 1 }, {
    unique: true, partialFilterExpression: { selfReported: true }
  });
  await db.collection("sessions").createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
}

async function catalog(req, res) {
  const programs = await db.collection("programs").find({}, { projection: publicPrograms }).sort({ programName: 1 }).toArray();
  const courses = await db.collection("courses").find({}, { projection: { _id: 0, courseId: 1, title: 1, credits: 1, genEd: 1 } }).sort({ courseId: 1 }).toArray();
  res.json({ programs, courses, graduationCredits, genEdCategories: Object.keys(categories) });
}

async function declarations(body, studentId) {
  const rows = [];
  for (const [field, programType] of [["major", "Major"], ["minor", "Minor"]]) {
    const programId = body[field];
    if (programId === "") continue;
    if (typeof programId !== "string" || !await db.collection("programs").findOne({ programId, programType })) {
      throw invalid("Choose a valid " + field + ".");
    }
    rows.push({ studentId, programId });
  }
  return rows;
}

async function createSession(student, session) {
  const token = crypto.randomBytes(32).toString("hex");
  await db.collection("sessions").insertOne({
    _id: digest(token), accountId: student._id, expires: new Date(Date.now() + 86400000)
  }, { session });
  return token;
}

async function authenticate(req, res, next) {
  const token = (req.get("authorization") || "").match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  const session = token && await db.collection("sessions").findOne({ _id: digest(token), expires: { $gt: new Date() } });
  const student = session && await db.collection("students").findOne({ _id: session.accountId });
  if (!student) return res.status(401).json({ message: "Please log in." });
  req.user = { studentId: student.studentId, sessionId: session._id };
  next();
}

async function signup(req, res) {
  const { studentId: rawId, password, completed } = req.body || {};
  if (typeof rawId !== "string" || !/^[a-z0-9_-]{1,40}$/i.test(rawId.trim())) throw invalid("Use 1–40 letters, numbers, hyphens or underscores for the student ID.");
  if (typeof password !== "string" || password.length < 8 || password.length > 128) throw invalid("Use a password of 8–128 characters.");
  if (!Array.isArray(completed) || !completed.every(id => typeof id === "string")) throw invalid("Choose completed courses from the catalog.");
  const studentId = rawId.trim().toUpperCase();
  const rows = await declarations(req.body, studentId);
  const ids = [...new Set(completed)];
  if (ids.length !== await db.collection("courses").countDocuments({ courseId: { $in: ids } })) throw invalid("Unknown course in history.");
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = (await scrypt(password, salt, 64)).toString("hex");
  const session = client.startSession();
  try {
    const token = await session.withTransaction(async () => {
      const student = await db.collection("students").insertOne({ studentId, salt, hash }, { session });
      if (rows.length) await db.collection("student_programs").insertMany(rows, { session });
      if (ids.length) await db.collection("completed_courses").insertMany(ids.map(courseId => ({ studentId, courseId, grade: "P", selfReported: true })), { session });
      return createSession({ _id: student.insertedId }, session);
    });
    res.status(201).json({ token });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That student ID is already in use." });
    throw error;
  } finally { await session.endSession(); }
}

async function login(req, res) {
  const { studentId, password } = req.body || {};
  const student = typeof studentId === "string" && await db.collection("students").findOne({ studentId: studentId.trim().toUpperCase() });
  const validInput = typeof password === "string" && password.length <= 128;
  const hash = validInput && await scrypt(password, student?.salt || "unassigned-student", 64);
  if (!student?.hash || !hash || !crypto.timingSafeEqual(hash, Buffer.from(student.hash, "hex"))) {
    return res.status(401).json({ message: "Student ID or password is incorrect." });
  }
  res.json({ token: await createSession(student) });
}

async function logout(req, res) {
  await db.collection("sessions").deleteOne({ _id: req.user.sessionId });
  res.json({ success: true });
}

async function savePrograms(req, res) {
  const { studentId } = req.user;
  const rows = await declarations(req.body || {}, studentId);
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      await db.collection("students").updateOne({ studentId }, { $inc: { profileVersion: 1 } }, { session });
      await db.collection("student_programs").deleteMany({ studentId }, { session });
      if (rows.length) await db.collection("student_programs").insertMany(rows, { session });
    });
  } finally { await session.endSession(); }
  res.json({ success: true });
}

async function changeHistory(req, res) {
  const { studentId } = req.user;
  const { courseId } = req.params;
  if (!await db.collection("courses").findOne({ courseId })) throw invalid("Unknown course.");
  const key = { studentId, courseId, selfReported: true };
  if (req.method === "DELETE") await db.collection("completed_courses").deleteMany(key);
  else await db.collection("completed_courses").updateOne(key, { $setOnInsert: { grade: "P" } }, { upsert: true });
  res.json({ success: true });
}

module.exports = { initializeAccounts, createSession, catalog, authenticate, signup, login, logout, savePrograms, changeHistory };
