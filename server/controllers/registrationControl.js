// Registering Class Logic
const { client, db } = require("../db");
const { RegError } = require("../errors");
const { evaluatePrereqs } = require("../utils/requirements");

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
async function findConflicts(newSections, currentSections, session) {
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

  const conflicts = new Map();
  for (const n of newMeetings) {
    const others = [...oldMeetings, ...newMeetings.filter((m) => m.classNbr !== n.classNbr)];
    for (const o of others) {
      if (overlaps(n, o)) {
        const key = [n.classNbr, o.classNbr].sort().join("-");
        conflicts.set(key, { classNbr: n.classNbr, withClassNbr: o.classNbr, withCourseId: courseOf[o.classNbr] });
      }
    }
  }
  return [...conflicts.values()];
}

async function resolveBundle(item, studentId, session) {
  const { classNbr, linkedClassNbr, linkedClassNbrs } = item || {};
  if (typeof classNbr !== "string" || !classNbr) throw new RegError("BAD_REQUEST", { reason: "classNbr is required." });

  const sections = db.collection("sections");
  const enrollments = db.collection("enrollments");
  const section = await sections.findOne({ classNbr }, { session });
  if (!section) throw new RegError("SECTION_NOT_FOUND", { classNbr });

  const isLinked = section.linkedTo !== null && section.linkedTo !== undefined; // lab/discussion
  const toEnroll = [section];

  const selected = linkedClassNbrs ?? (linkedClassNbr ? [linkedClassNbr] : []);
  if (!Array.isArray(selected) || !selected.every(id => typeof id === "string") ||
      new Set(selected).size !== selected.length || (isLinked && selected.length)) {
    throw new RegError("BAD_REQUEST", { reason: "Invalid linked section selection." });
  }

  // 2. lab/discussion rules
  if (isLinked) {
    // picking a replacement lab/discussion: must already be in its lecture
    const inLecture = await enrollments.findOne({ studentId, classNbr: section.linkedTo, status: "Enrolled" }, { session });
    if (!inLecture) throw new RegError("LECTURE_REQUIRED", { classNbr, lectureClassNbr: section.linkedTo });
  } else {
    // lecture with labs/discussions: student must pick one
    const options = await sections.find({ linkedTo: classNbr }, { session }).toArray();
    const requiredTypes = new Set(options.map(s => s.sectionType));
    const chosenTypes = new Set();
    for (const id of selected) {
      const chosen = options.find(s => s.classNbr === id);
      if (!chosen || chosenTypes.has(chosen.sectionType)) {
        throw new RegError("INVALID_LINKED_SECTION", { classNbr, linkedClassNbr: id });
      }
      chosenTypes.add(chosen.sectionType);
      toEnroll.push(chosen);
    }
    if (chosenTypes.size !== requiredTypes.size) {
      throw new RegError("LAB_REQUIRED", { courseId: section.courseId,
        options: options.map(s => s.classNbr), types: [...requiredTypes] });
    }
  }

  return toEnroll;
}

async function registerItems(items, studentId) {
  if (!Array.isArray(items) || !items.length) throw new RegError("BAD_REQUEST", { reason: "Select at least one course." });
  const sections = db.collection("sections");
  const enrollments = db.collection("enrollments");
  const session = client.startSession();
  try {
    return await session.withTransaction(async () => {
      const lock = await db.collection("students").updateOne({ studentId }, { $inc: { regVersion: 1 } }, { session });
      if (!lock.matchedCount) throw new RegError("STUDENT_NOT_FOUND");
      const bundles = [];
      const failures = new Map();
      function record(section, error) {
        failures.set(section + " — " + error.message, error);
      }
      for (const item of items) {
        try { bundles.push(await resolveBundle(item, studentId, session)); }
        catch (error) {
          if (!(error instanceof RegError)) throw error;
          record("Section #" + (item?.classNbr || "?"), error);
        }
      }
      const all = bundles.flat();
      await sections.updateMany({ classNbr: { $in: all.map(s => s.classNbr) } }, { $inc: { regVersion: 1 } }, { session });
      const current = await getCurrentSections(studentId, session);
      const history = await db.collection("completed_courses").find({ studentId }, { session }).toArray();
      const rules = await db.collection("prerequisites").find({ courseId: { $in: all.map(s => s.courseId) } }, { session }).toArray();
      for (const toEnroll of bundles) {
        const section = toEnroll[0];
        const currentSections = current.filter(s => s.term === section.term);
        const sameTerm = all.filter(s => s.term === section.term);
        if (!section.linkedTo) {
          const planned = [...currentSections, ...sameTerm].map(s => s.courseId);
          const result = evaluatePrereqs(rules.filter(r => r.courseId === section.courseId), history, planned);
          if (!result.eligible) record(section.courseId + " #" + section.classNbr,
            new RegError("PREREQ_NOT_MET", { courseId: section.courseId, missing: result.missing.map(r => r.courseId) }));
        }
        // already registered 
        for (const s of toEnroll) {
          const dup = currentSections.find((c) => c.courseId === s.courseId && c.sectionType === s.sectionType);
          if (dup) record(s.courseId + " #" + s.classNbr, new RegError("ALREADY_REGISTERED", { courseId: s.courseId }));
        }

        // seats = seatLimit - Enrolled rows
        for (const s of toEnroll) {
          const taken = await enrollments.countDocuments({ classNbr: s.classNbr, status: "Enrolled" }, { session });
          if (taken >= s.seatLimit) {
            record(s.courseId + " #" + s.classNbr, new RegError("SECTION_FULL", { classNbr: s.classNbr, courseId: s.courseId }));
          }
        }

        // time conflicts
        for (const conflict of await findConflicts(toEnroll, currentSections, session)) {
          record(section.courseId + " #" + conflict.classNbr, new RegError("TIME_CONFLICT", conflict));
        }

        current.push(...toEnroll);
      }
      if (failures.size) {
        const first = failures.values().next().value;
        first.details.failures = [...failures.keys()];
        if (failures.size > 1) first.message = "Registration failed. Please review these issues.";
        throw first;
      }
      // Save every section together only after all validation passes.

      const docs = all.map((s) => ({
        enrollmentId: "E" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        studentId,
        classNbr: s.classNbr,
        enrollDate: new Date(),
        status: "Enrolled",
      }));
      await enrollments.insertMany(docs, { session });
      return bundles;
    });
  } finally { await session.endSession(); }
}

async function register(req, res) {
  const [bundle] = await registerItems([req.body], req.user.studentId);
  const [section, ...linked] = bundle;
  let message = `Registered for ${section.courseId} (section ${section.classNbr}).`;
  for (const s of linked) message += ` Also registered for ${s.sectionType.toLowerCase()} section ${s.classNbr}.`;
  res.status(201).json({ success: true, message, enrolled: bundle.map(s => s.classNbr) });
}

async function registerCart(req, res) {
  const bundles = await registerItems(req.body?.items, req.user.studentId);
  res.status(201).json({ success: true, message: "Registered for " + bundles.map(b => b[0].courseId).join(", ") + ".",
    enrolled: bundles.flat().map(s => s.classNbr) });
}

module.exports = { register, registerCart };
