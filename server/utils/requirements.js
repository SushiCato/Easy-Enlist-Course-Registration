const { db } = require("../db");

const grades = ["F", "D-", "D", "D+", "C-", "C", "C+", "B-", "B", "B+", "A-", "A"];

function passedWith(grade, minGrade) {
  if (grade === "S" || grade === "P") return true;
  return grades.indexOf(grade) >= grades.indexOf(minGrade);
}

// US-01
// courses a student still needs = required by their programs - completed
async function getRemainingRequired(studentId) {
  const student = await db.collection("students").findOne({ studentId: studentId });
  if (!student) throw new Error("Student not found");

  const completed = await db.collection("completed_courses").find({ studentId: studentId }).toArray();
  const done = [];
  for (const c of completed) {
    if (c.grade !== "F") done.push(c.courseId);
  }

  const myPrograms = await db.collection("student_programs").find({ studentId: studentId }).toArray();

  const needed = {};
  for (const sp of myPrograms) {
    const reqs = await db.collection("program_requirements").find({ programId: sp.programId }).toArray();
    for (const r of reqs) {
      if (done.includes(r.courseId)) continue;
      if (!needed[r.courseId]) {
        needed[r.courseId] = { courseId: r.courseId, category: r.category, programs: [] };
      }
      needed[r.courseId].programs.push(sp.programId);
    }
  }

  return Object.values(needed);
}

// US-02
// checks if a student meets the prereqs for a course
// plannedCourseIds = other courses theyre adding this term (counts for coreqs)
async function checkPrereqs(studentId, courseId, plannedCourseIds = []) {
  const student = await db.collection("students").findOne({ studentId: studentId });
  const course = await db.collection("courses").findOne({ courseId: courseId });
  if (!student) throw new Error("Student not found");
  if (!course) throw new Error("Course not found");

  const completed = await db.collection("completed_courses").find({ studentId: studentId }).toArray();

  // courses theyre already enrolled in also count for coreqs
  const thisTerm = [...plannedCourseIds];
  const enrolled = await db.collection("enrollments").find({ studentId: studentId, status: "Enrolled" }).toArray();
  for (const e of enrolled) {
    const section = await db.collection("sections").findOne({ classNbr: e.classNbr });
    if (section) thisTerm.push(section.courseId);
  }

  const prereqs = await db.collection("prerequisites").find({ courseId: courseId }).toArray();

  const missing = [];
  for (const req of prereqs) {
    const passed = completed.some(
      (c) => c.courseId === req.requiredCourseId && passedWith(c.grade, req.minGrade)
    );
    if (passed) continue;
    if (req.reqType === "Coreq" && thisTerm.includes(req.requiredCourseId)) continue;

    missing.push({ courseId: req.requiredCourseId, reqType: req.reqType, minGrade: req.minGrade });
  }

  return { eligible: missing.length === 0, missing: missing };
}

module.exports = { getRemainingRequired, checkPrereqs, passedWith };
