// Dropping Class Logic
const { client, db } = require("../db");
const { RegError } = require("../errors");

// DELETE /api/registrations/:classNbr
async function drop(req, res) {
  const studentId = req.user && req.user.studentId;
  const { classNbr } = req.params;

  if (!studentId) throw new RegError("BAD_REQUEST", { reason: "Not logged in." });

  const sections = db.collection("sections");
  const enrollments = db.collection("enrollments");

  // 1. section must exist
  const section = await sections.findOne({ classNbr });
  if (!section) throw new RegError("SECTION_NOT_FOUND", { classNbr });

  // 2. student must actually be enrolled in it
  const enrollment = await enrollments.findOne({ studentId, classNbr, status: "Enrolled" });
  if (!enrollment) throw new RegError("NOT_REGISTERED", { classNbr });

  const isLinkedSection = section.linkedTo !== null && section.linkedTo !== undefined; // lab/discussion
  const toDrop = [classNbr];
  const droppedLinked = [];

  // 3. dropping a lecture also drop any of its labs/discussions the student is in
  if (!isLinkedSection) {
    const linked = await sections.find({ linkedTo: classNbr }).toArray();
    if (linked.length > 0) {
      const enrolledLinked = await enrollments
        .find({
          studentId,
          status: "Enrolled",
          classNbr: { $in: linked.map((s) => s.classNbr) },
        })
        .toArray();
      for (const e of enrolledLinked) {
        toDrop.push(e.classNbr);
        droppedLinked.push(e.classNbr);
      }
    }
  }

  // 4. drop everything together (all or nothing)
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      await enrollments.updateMany(
        { studentId, status: "Enrolled", classNbr: { $in: toDrop } },
        { $set: { status: "Dropped", dropDate: new Date() } },
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  // dropping message
  let message = `Dropped ${section.courseId} (section ${classNbr}).`;
  if (droppedLinked.length > 0) {
    message += ` Also dropped linked section(s): ${droppedLinked.join(", ")}.`;
  }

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
        .find({ linkedTo: section.linkedTo, classNbr: { $ne: classNbr } })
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

module.exports = { drop };