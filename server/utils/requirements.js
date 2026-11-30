// Helper logic for US-01 (courses still needed) and US-02 (prereq/coreq check).
const { Program, Course, Student, Enrollment, Section } = require("../models");

const GRADE_ORDER = ["F", "D-", "D", "D+", "C-", "C", "C+", "B-", "B", "B+", "A-", "A"];
const PASSING = ["S", "P"]; // satisfactory / pass grades count as passing

function meetsMinGrade(grade, minGrade) {
  if (PASSING.includes(grade)) return true;
  return GRADE_ORDER.indexOf(grade) >= GRADE_ORDER.indexOf(minGrade);
}

// US-01: courses still needed = required by the student's programs - completed (business rule 5)
async function getRemainingRequired(studentId) {
  const student = await Student.findOne({ studentId });
  if (!student) throw new Error("Student not found");

  const programs = await Program.find({ programId: { $in: student.programs } });
  const completedIds = new Set(
    student.completed.filter((c) => c.grade !== "F").map((c) => c.courseId)
  );

  const remaining = new Map(); // courseId -> { courseId, category, programs: [] }
  for (const p of programs) {
    for (const r of p.requires) {
      if (completedIds.has(r.courseId)) continue;
      if (!remaining.has(r.courseId)) {
        remaining.set(r.courseId, { courseId: r.courseId, category: r.category, programs: [] });
      }
      remaining.get(r.courseId).programs.push(p.programId);
    }
  }
  return [...remaining.values()];
}

// US-02: can this student take this course? (business rule 2)
// plannedCourseIds = courses the student is enrolled in / adding this term (satisfies coreqs)
async function checkPrereqs(studentId, courseId, plannedCourseIds = []) {
  const [student, course] = await Promise.all([
    Student.findOne({ studentId }),
    Course.findOne({ courseId }),
  ]);
  if (!student) throw new Error("Student not found");
  if (!course) throw new Error("Course not found");

  // Count current-term enrollments toward coreqs too
  const active = await Enrollment.find({ studentId, status: "Enrolled" });
  const activeSections = await Section.find({ classNbr: { $in: active.map((e) => e.classNbr) } });
  const thisTerm = new Set([...plannedCourseIds, ...activeSections.map((s) => s.courseId)]);

  const missing = [];
  for (const req of course.prereqs) {
    const done = student.completed.find(
      (c) => c.courseId === req.courseId && meetsMinGrade(c.grade, req.minGrade)
    );
    if (done) continue;
    if (req.reqType === "Coreq" && thisTerm.has(req.courseId)) continue;
    missing.push({ courseId: req.courseId, reqType: req.reqType, minGrade: req.minGrade });
  }
  return { eligible: missing.length === 0, missing };
}

module.exports = { getRemainingRequired, checkPrereqs, meetsMinGrade };
