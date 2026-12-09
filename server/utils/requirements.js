const { db } = require("../db");

const grades = ["F", "D-", "D", "D+", "C-", "C", "C+", "B-", "B", "B+", "A-", "A"];

function passedWith(grade, minGrade) {
  if (grade === "S" || grade === "P") return true;
  return grades.indexOf(grade) >= grades.indexOf(minGrade);
}

// Keep each program's category and elective target for courses shared by two programs.
async function getProgramRequirements(studentId) {
  const declarations = await db.collection("student_programs").find({ studentId }).toArray();
  const programIds = declarations.map(record => record.programId);
  const filter = { programId: { $in: programIds } };
  return loadProgramRequirements(filter);
}

async function loadProgramRequirements(filter) {
  const programs = await db.collection("programs").find(filter).toArray();
  const rows = await db.collection("program_requirements").find(filter).toArray();

  return programs.map(program => ({
    ...program,
    requirements: rows.filter(row => row.programId === program.programId)
  }));
}

// US-01: Return unfinished core courses and choices for unfinished elective groups.
async function getRemainingRequired(studentId) {
  const student = await db.collection("students").findOne({ studentId });
  if (!student) throw new Error("Student not found");

  const history = await db.collection("completed_courses").find({ studentId }).toArray();
  const done = new Set(history.filter(row => row.grade !== "F").map(row => row.courseId));
  const needed = new Map();

  for (const program of await getProgramRequirements(studentId)) {
    const electives = program.requirements.filter(row => row.category === "Elective");
    const earned = electives.filter(row => done.has(row.courseId)).length;
    // Older program records treated every listed elective as required.
    const target = program.electiveCoursesRequired ?? electives.length;
    for (const { courseId, category } of program.requirements) {
      if (done.has(courseId) || (category === "Elective" && earned >= target)) continue;
      if (!needed.has(courseId)) needed.set(courseId, { courseId, category, programs: [] });
      const entry = needed.get(courseId);
      if (category === "Core") entry.category = "Core";
      entry.programs.push(program.programId);
    }
  }
  return Array.from(needed.values());
}

// US-02
// checks if a student meets the prereqs for a course
// plannedCourseIds = other courses theyre adding this term (counts for coreqs)
async function checkPrereqs(studentId, courseId, plannedCourseIds = [], term) {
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
    if (section && (!term || section.term === term)) thisTerm.push(section.courseId);
  }

  const prereqs = await db.collection("prerequisites").find({ courseId: courseId }).toArray();

  return evaluatePrereqs(prereqs, completed, thisTerm);
}

function evaluatePrereqs(prereqs, completed, thisTerm) {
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

module.exports = { loadProgramRequirements, getProgramRequirements, getRemainingRequired, checkPrereqs, evaluatePrereqs, passedWith };
