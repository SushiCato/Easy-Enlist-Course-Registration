// Dropping Class Logic
const { client, db } = require("../db");
const { RegError } = require("../errors");

const { evaluatePrereqs } = require("../utils/requirements");

async function dropPlan(studentId, section, session) {
  const opts = { session };
  const active = await db.collection("enrollments").find({ studentId, status: "Enrolled" }, opts).toArray();
  if (!active.some(e => e.classNbr === section.classNbr)) {
    throw new RegError("NOT_REGISTERED", { classNbr: section.classNbr });
  }
  if (section.linkedTo) return [section];

  const enrolled = await db.collection("sections").find({
    term: section.term, classNbr: { $in: active.map(e => e.classNbr) }
  }, opts).toArray();
  const lectures = enrolled.filter(s => !s.linkedTo);
  const ids = lectures.map(s => s.courseId);
  const rules = await db.collection("prerequisites").find({
    reqType: "Coreq", courseId: { $in: ids }, requiredCourseId: { $in: ids }
  }, opts).toArray();
  const history = await db.collection("completed_courses").find({ studentId }, opts).toArray();
  const connections = new Map(ids.map(id => [id, []]));
  for (const rule of rules) {
    if (evaluatePrereqs([rule], history, []).eligible) continue;
    connections.get(rule.courseId).push(rule.requiredCourseId);
    connections.get(rule.requiredCourseId).push(rule.courseId);
  }
  const affected = new Set([section.courseId]);
  for (const id of affected) {
    for (const partner of connections.get(id)) affected.add(partner);
  }
  const parents = new Set(lectures.filter(s => affected.has(s.courseId)).map(s => s.classNbr));
  return enrolled.filter(s => parents.has(s.classNbr) || parents.has(s.linkedTo));
}

async function previewDrop(req, res) {
  const section = await db.collection("sections").findOne({ classNbr: req.params.classNbr });
  if (!section) throw new RegError("SECTION_NOT_FOUND", { classNbr: req.params.classNbr });
  const plan = await dropPlan(req.user.studentId, section);
  res.json({ sections: plan.map(({ courseId, sectionType, classNbr }) => ({ courseId, sectionType, classNbr })) });
}
async function drop(req, res) {
  const studentId = req.user && req.user.studentId;
  const { classNbr } = req.params;

  if (!studentId) throw new RegError("BAD_REQUEST", { reason: "Not logged in." });

  const sections = db.collection("sections");
  const enrollments = db.collection("enrollments");

  // Check the section before opening a transaction.
  const section = await sections.findOne({ classNbr });
  if (!section) throw new RegError("SECTION_NOT_FOUND", { classNbr });

  const isLinkedSection = Boolean(section.linkedTo);
  let toDrop;
  // Serialize schedule changes and drop the entire bundle in one transaction.
  const session = client.startSession();
  try {
    toDrop = await session.withTransaction(async () => {
      await db.collection("students").updateOne({ studentId }, { $inc: { regVersion: 1 } }, { session });
      const plan = await dropPlan(studentId, section, session);
      const sectionIds = plan.map(s => s.classNbr);
      const confirmed = req.body?.confirmedSections;
      const hasPartner = plan.some(s => !s.linkedTo && s.courseId !== section.courseId);
      if (confirmed !== undefined || hasPartner) {
        if (!Array.isArray(confirmed) || confirmed.length !== sectionIds.length ||
            !sectionIds.every(id => confirmed.includes(id))) {
          throw new RegError("DROP_CONFIRMATION_REQUIRED");
        }
      }
      await enrollments.updateMany(
        { studentId, status: "Enrolled", classNbr: { $in: sectionIds } },
        { $set: { status: "Dropped", dropDate: new Date() } },
        { session }
      );
      return sectionIds;
    });
  } finally {
    await session.endSession();
  }

  const others = toDrop.filter(id => id !== classNbr);
  const message = `Dropped ${section.courseId} (section ${classNbr}).` +
    (others.length ? ` Also dropped: ${others.map(id => "#" + id).join(", ")}.` : "");
  const result = { success: true, message, dropped: toDrop };

  // 5. if dropped a lab/discussion but still in the lecture must pick a new one
  if (isLinkedSection) {
    const lectureStillEnrolled = await enrollments.findOne({
      studentId,
      classNbr: section.linkedTo,
      status: "Enrolled",
    });

    if (lectureStillEnrolled) {
      const siblings = await sections
        .find({ linkedTo: section.linkedTo, sectionType: section.sectionType, classNbr: { $ne: classNbr } })
        .toArray();

      result.needsLinkedSection = {
        lectureClassNbr: section.linkedTo,
        sectionType: section.sectionType,
        options: siblings.map((s) => ({ classNbr: s.classNbr, sectionType: s.sectionType })),
      };
      result.warning =
        `You dropped the ${section.sectionType.toLowerCase()} for ${section.courseId}. ` +
        `You need to pick another ${section.sectionType.toLowerCase()} to stay registered for this course.`;
    }
  }

  res.json(result);
}

module.exports = { drop, previewDrop };