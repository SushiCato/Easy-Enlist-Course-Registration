// Registering Class Logic
const { client, db } = require("../db");
const { RegError } = require("../errors");
const { checkPrereqs } = require("../utils/requirements");

function overlaps(a, b) {
  return a.day === b.day && a.startTime < b.endTime && b.startTime < a.endTime; // "HH:MM" strings compare fine
}

// sections the student is currently enrolled in
async function getCurrentSections(studentId, session) {
  const current = await db
    .collection("enrollments")
    .find({ studentId, status: "Enrolled" }, { session })
    .toArray();
  if (current.length === 0) return [];
  return db
    .collection("sections")
    .find({ classNbr: { $in: current.map((e) => e.classNbr) } }, { session })
    .toArray();
}

// Checks the new sections against the student's schedule AND against each other.
async function findConflict(newSections, currentSections, session) {
  const newNbrs = newSections.map((s) => s.classNbr);
  const oldNbrs = currentSections.map((s) => s.classNbr);
  const courseOf = {};
  for (const s of [...newSections, ...currentSections]) courseOf[s.classNbr] = s.courseId;

  const all = await db
    .collection("meeting_times")
    .find({ classNbr: { $in: [...newNbrs, ...oldNbrs] } }, { session })
    .toArray();
  const newMeetings = all.filter((m) => newNbrs.includes(m.classNbr));
  const oldMeetings = all.filter((m) => oldNbrs.includes(m.classNbr));

  for (const n of newMeetings) {
    const others = [...oldMeetings, ...newMeetings.filter((m) => m.classNbr !== n.classNbr)];
    for (const o of others) {
      if (overlaps(n, o)) {
        return { withClassNbr: o.classNbr, withCourseId: courseOf[o.classNbr] };
      }
    }
  }
  return null;
}

// POST /api/registrations   body: { classNbr, linkedClassNbr? }
async function register(req, res) {
  const studentId = req.user && req.user.studentId;
  const { classNbr, linkedClassNbr } = req.body || {};

  if (!studentId) throw new RegError("BAD_REQUEST", { reason: "Not logged in." });
  if (!classNbr) throw new RegError("BAD_REQUEST", { reason: "classNbr is required." });

  const students = db.collection("students");
  const sections = db.collection("sections");
  const enrollments = db.collection("enrollments");

  // 1. student and section must exist
  const student = await students.findOne({ studentId });
  if (!student) throw new RegError("STUDENT_NOT_FOUND");

  const section = await sections.findOne({ classNbr });
  if (!section) throw new RegError("SECTION_NOT_FOUND", { classNbr });

  const isLinked = section.linkedTo !== null && section.linkedTo !== undefined; // lab/discussion
  const toEnroll = [section];

  // 2. lab/discussion rules
  if (isLinked) {
    // picking a replacement lab/discussion: must already be in its lecture
    const inLecture = await enrollments.findOne({ studentId, classNbr: section.linkedTo, status: "Enrolled" });
    if (!inLecture) throw new RegError("LECTURE_REQUIRED", { classNbr, lectureClassNbr: section.linkedTo });
  } else {
    // lecture with labs/discussions: student must pick one
    const options = await sections.find({ linkedTo: classNbr }).toArray();
    if (options.length > 0) {
      if (!linkedClassNbr) {
        throw new RegError("LAB_REQUIRED", {
          courseId: section.courseId,
          options: options.map((s) => s.classNbr),
        });
      }
      const chosen = options.find((s) => s.classNbr === linkedClassNbr);
      if (!chosen) throw new RegError("INVALID_LINKED_SECTION", { classNbr, linkedClassNbr });
      toEnroll.push(chosen);
    }
  }

  // 3. prereqs when registering a lecture/main section
  if (!isLinked) {
    const currentSections = await getCurrentSections(studentId);
    const planned = currentSections.map((s) => s.courseId);
    const result = await checkPrereqs(studentId, section.courseId, planned);
    if (!result.eligible) {
      const missing = (result.missing || []).map((m) => (typeof m === "string" ? m : m.courseId));
      throw new RegError("PREREQ_NOT_MET", { missing });
    }
  }

  // 4. duplicate / seats / conflicts / save, all inside one transaction
  const session = client.startSession();
  let created = [];
  try {
    await session.withTransaction(async () => {
      created = [];

      // touch the section rows first so two students can't take the last seat at the same time
      await sections.updateMany(
        { classNbr: { $in: toEnroll.map((s) => s.classNbr) } },
        { $inc: { regVersion: 1 } },
        { session }
      );

      const currentSections = await getCurrentSections(studentId, session);

      // already registered 
      for (const s of toEnroll) {
        const dup = currentSections.find((c) => c.courseId === s.courseId && c.sectionType === s.sectionType);
        if (dup) throw new RegError("ALREADY_REGISTERED", { courseId: s.courseId });
      }

      // seats = seatLimit - Enrolled rows
      for (const s of toEnroll) {
        const taken = await enrollments.countDocuments({ classNbr: s.classNbr, status: "Enrolled" }, { session });
        if (taken >= s.seatLimit) {
          throw new RegError("SECTION_FULL", { classNbr: s.classNbr, courseId: s.courseId });
        }
      }

      // time conflicts
      const conflict = await findConflict(toEnroll, currentSections, session);
      if (conflict) throw new RegError("TIME_CONFLICT", conflict);

      // save new rows, old "Dropped" rows stay as history

      const docs = toEnroll.map((s) => ({
        enrollmentId: "E" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        studentId,
        classNbr: s.classNbr,
        enrollDate: new Date(),
        status: "Enrolled",
      }));
      await enrollments.insertMany(docs, { session });
      created = docs;
    });
  } finally {
    await session.endSession();
  }

  let message = `Registered for ${section.courseId} (section ${classNbr}).`;
  if (toEnroll.length > 1) {
    message += ` Also registered for ${toEnroll[1].sectionType.toLowerCase()} section ${toEnroll[1].classNbr}.`;
  }

  res.status(201).json({
    success: true,
    message,
    enrolled: created.map((e) => e.classNbr),
  });
}

module.exports = { register };