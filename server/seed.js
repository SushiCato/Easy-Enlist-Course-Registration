// run with: npm run seed
// this deletes everything and reloads the test data
const { client, db, connectDB } = require("./db");

const TERM = "Spring 2027";

const courses = [
  { courseId: "ICSI201", subject: "ICSI", courseNumber: "201", title: "Introduction to Computer Science", credits: 4, description: "Programming fundamentals in Java." },
  { courseId: "ICSI210", subject: "ICSI", courseNumber: "210", title: "Discrete Structures", credits: 3, description: "Logic, sets, proofs, and combinatorics." },
  { courseId: "ICSI213", subject: "ICSI", courseNumber: "213", title: "Data Structures", credits: 4, description: "Lists, stacks, queues, trees, and hashing." },
  { courseId: "ICSI311", subject: "ICSI", courseNumber: "311", title: "Principles of Programming Languages", credits: 3, description: "Language design and paradigms." },
  { courseId: "ICSI333", subject: "ICSI", courseNumber: "333", title: "System Fundamentals", credits: 3, description: "C programming and Unix systems." },
  { courseId: "ICSI403", subject: "ICSI", courseNumber: "403", title: "Design and Analysis of Algorithms", credits: 3, description: "Algorithm design and complexity." },
  { courseId: "ICSI404", subject: "ICSI", courseNumber: "404", title: "Computer Organization", credits: 3, description: "Digital logic, datapaths, and CPU design." },
  { courseId: "ICSI410", subject: "ICSI", courseNumber: "410", title: "Database Systems", credits: 3, description: "Relational models, SQL, and design." },
  { courseId: "ICSI416", subject: "ICSI", courseNumber: "416", title: "Computer Communication Networks", credits: 3, description: "Network protocols and the Internet stack." },
  { courseId: "ICSI418Y", subject: "ICSI", courseNumber: "418Y", title: "Software Engineering", credits: 3, description: "Team software projects and process." },
  { courseId: "ICSI424", subject: "ICSI", courseNumber: "424", title: "Computer Security", credits: 3, description: "Security principles, attacks, and defenses." },
  { courseId: "MATH111", subject: "MATH", courseNumber: "111", title: "Calculus I", credits: 4, description: "Limits, derivatives, and integrals." },
  { courseId: "MATH112", subject: "MATH", courseNumber: "112", title: "Calculus II", credits: 4, description: "Integration techniques and series." },
  { courseId: "MATH220", subject: "MATH", courseNumber: "220", title: "Linear Algebra", credits: 3, description: "Vectors, matrices, and linear maps." },
  { courseId: "MATH367", subject: "MATH", courseNumber: "367", title: "Probability", credits: 3, description: "Probability theory and distributions." },
  { courseId: "PHY140", subject: "PHY", courseNumber: "140", title: "Physics I: Mechanics", credits: 3, description: "Kinematics, forces, and energy." },
  { courseId: "WRI105", subject: "WRI", courseNumber: "105", title: "Writing and Critical Inquiry", credits: 3, description: "Academic writing gen-ed." },
  { courseId: "MATH230", subject: "MATH", courseNumber: "230", title: "Multivariable Calculus", credits: 3, description: "Sample course in multivariable calculus." },
  { courseId: "MATH310", subject: "MATH", courseNumber: "310", title: "Differential Equations", credits: 3, description: "Sample course in differential equations." },
  { courseId: "MATH330", subject: "MATH", courseNumber: "330", title: "Numerical Methods", credits: 3, description: "Sample course in numerical methods." },
  { courseId: "STAT200", subject: "STAT", courseNumber: "200", title: "Introduction to Statistics", credits: 3, description: "Sample course in introduction to statistics." },
  { courseId: "STAT240", subject: "STAT", courseNumber: "240", title: "Statistical Computing", credits: 3, description: "Sample course in statistical computing." },
  { courseId: "STAT301", subject: "STAT", courseNumber: "301", title: "Statistical Inference", credits: 3, description: "Sample course in statistical inference." },
  { courseId: "STAT310", subject: "STAT", courseNumber: "310", title: "Regression Analysis", credits: 3, description: "Sample course in regression analysis." },
  { courseId: "STAT320", subject: "STAT", courseNumber: "320", title: "Experimental Design", credits: 3, description: "Sample course in experimental design." },
  { courseId: "STAT340", subject: "STAT", courseNumber: "340", title: "Time Series", credits: 3, description: "Sample course in time series." },
  { courseId: "STAT350", subject: "STAT", courseNumber: "350", title: "Sampling Methods", credits: 3, description: "Sample course in sampling methods." },
  { courseId: "PHY150", subject: "PHY", courseNumber: "150", title: "Electricity and Magnetism", credits: 3, description: "Sample course in electricity and magnetism." },
  { courseId: "PHY215", subject: "PHY", courseNumber: "215", title: "Modern Physics", credits: 3, description: "Sample course in modern physics." },
  { courseId: "PHY250", subject: "PHY", courseNumber: "250", title: "Experimental Physics", credits: 3, description: "Sample course in experimental physics." },
  { courseId: "PHY310", subject: "PHY", courseNumber: "310", title: "Thermal Physics", credits: 3, description: "Sample course in thermal physics." },
  { courseId: "PHY330", subject: "PHY", courseNumber: "330", title: "Classical Mechanics", credits: 3, description: "Sample course in classical mechanics." },
  { courseId: "PHY350", subject: "PHY", courseNumber: "350", title: "Quantum Physics", credits: 3, description: "Sample course in quantum physics." },
  { courseId: "PHY365", subject: "PHY", courseNumber: "365", title: "Computational Physics", credits: 3, description: "Sample course in computational physics." },
  { courseId: "AST101", subject: "AST", courseNumber: "101", title: "Introduction to Astronomy", credits: 3, description: "Sample course in introduction to astronomy." },
  { courseId: "AST210", subject: "AST", courseNumber: "210", title: "Observational Astronomy", credits: 3, description: "Sample course in observational astronomy." },
  { courseId: "AST230", subject: "AST", courseNumber: "230", title: "Stars and Galaxies", credits: 3, description: "Sample course in stars and galaxies." },
  { courseId: "AST250", subject: "AST", courseNumber: "250", title: "Planetary Science", credits: 3, description: "Sample course in planetary science." },
  { courseId: "AST320", subject: "AST", courseNumber: "320", title: "Cosmology", credits: 3, description: "Sample course in cosmology." },
];

const subjectNames = {
  "ICSI": "Computer Science",
  "MATH": "Mathematics",
  "PHY": "Physics",
  "WRI": "Writing",
  "STAT": "Statistics",
  "AST": "Astronomy"
};
for (const course of courses) {
  course.subjectName = subjectNames[course.subject];
}

// HAS PREREQ - one row per course -> required course
const prerequisites = [
  { courseId: "ICSI210", requiredCourseId: "MATH112", reqType: "Coreq", minGrade: "C" },
  { courseId: "ICSI213", requiredCourseId: "ICSI201", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI311", requiredCourseId: "ICSI213", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI333", requiredCourseId: "ICSI213", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI403", requiredCourseId: "ICSI210", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI403", requiredCourseId: "ICSI213", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI404", requiredCourseId: "ICSI333", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI410", requiredCourseId: "ICSI213", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI416", requiredCourseId: "ICSI333", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI418Y", requiredCourseId: "ICSI311", reqType: "Prereq", minGrade: "C" },
  { courseId: "ICSI424", requiredCourseId: "ICSI333", reqType: "Prereq", minGrade: "C" },
  { courseId: "MATH112", requiredCourseId: "MATH111", reqType: "Prereq", minGrade: "C" },
  { courseId: "MATH220", requiredCourseId: "MATH112", reqType: "Prereq", minGrade: "C" },
  { courseId: "MATH367", requiredCourseId: "MATH112", reqType: "Prereq", minGrade: "C" },
  { courseId: "PHY140", requiredCourseId: "MATH111", reqType: "Coreq", minGrade: "C" },
];

// Sample curricula. Every core course and the specified number of electives are required.
const curricula = [
  {
    programId: "CS-BS", programName: "Computer Science", programType: "Major", electiveCoursesRequired: 3,
    core: ["ICSI201", "ICSI210", "ICSI213", "ICSI311", "ICSI333", "ICSI403", "ICSI404", "MATH111", "MATH112"],
    electives: ["ICSI410", "ICSI416", "ICSI418Y", "ICSI424"]
  },
  {
    programId: "MATH-MIN", programName: "Mathematics", programType: "Minor", electiveCoursesRequired: 1,
    core: ["MATH111", "MATH112", "MATH220", "MATH367"],
    electives: ["MATH230", "MATH310", "MATH330"]
  },
  {
    programId: "PHY-BS", programName: "Physics", programType: "Major", electiveCoursesRequired: 2,
    core: ["PHY140", "PHY150", "PHY215", "PHY250", "PHY310", "PHY330", "MATH111", "MATH112", "MATH230"],
    electives: ["PHY350", "PHY365", "AST230", "MATH310"]
  },
  {
    programId: "STAT-BS", programName: "Statistics", programType: "Major", electiveCoursesRequired: 3,
    core: ["STAT200", "STAT240", "STAT301", "STAT310", "STAT320", "MATH111", "MATH112", "MATH220", "MATH367"],
    electives: ["STAT340", "STAT350", "MATH330", "ICSI201"]
  },
  {
    programId: "AST-MIN", programName: "Astronomy", programType: "Minor", electiveCoursesRequired: 2,
    core: ["AST101", "AST210", "PHY140"],
    electives: ["AST230", "AST250", "AST320"]
  },
  {
    programId: "STAT-MIN", programName: "Statistics", programType: "Minor", electiveCoursesRequired: 1,
    core: ["STAT200", "STAT240", "MATH367"],
    electives: ["STAT301", "STAT310", "STAT320"]
  },
];
const programs = [];
const programRequirements = [];
for (const { core, electives, ...program } of curricula) {
  programs.push(program);
  for (const courseId of core) {
    programRequirements.push({ programId: program.programId, courseId, category: "Core" });
  }
  for (const courseId of electives) {
    programRequirements.push({ programId: program.programId, courseId, category: "Elective" });
  }
}

const instructors = [
  { instructorId: "I001", name: "Dr. Alice Chen", email: "achen@univ.edu" },
  { instructorId: "I002", name: "Dr. Brian Patel", email: "bpatel@univ.edu" },
  { instructorId: "I003", name: "Dr. Carmen Lopez", email: "clopez@univ.edu" },
  { instructorId: "I004", name: "Dr. David Kim", email: "dkim@univ.edu" },
];

// instructorId null = TBA, linkedTo = the lecture a lab/discussion belongs to
const sections = [
  { classNbr: "1001", courseId: "ICSI201", sectionType: "Lecture", seatLimit: 60, instructorId: "I001", location: "LC 7" },
  { classNbr: "1002", courseId: "ICSI201", sectionType: "Lab", seatLimit: 30, instructorId: "I001", location: "UAB 120", linkedTo: "1001" },
  { classNbr: "1003", courseId: "ICSI201", sectionType: "Lab", seatLimit: 30, instructorId: "I001", location: "UAB 120", linkedTo: "1001" },
  { classNbr: "1010", courseId: "ICSI210", seatLimit: 40, instructorId: "I002", location: "LC 12" },
  { classNbr: "1020", courseId: "ICSI213", seatLimit: 45, instructorId: "I003", location: "LC 5" },
  { classNbr: "1030", courseId: "ICSI311", seatLimit: 35, instructorId: "I002", location: "BB 129" },
  { classNbr: "1040", courseId: "ICSI333", seatLimit: 40, instructorId: "I004", location: "LC 3B" },
  { classNbr: "1050", courseId: "ICSI403", seatLimit: 35, instructorId: "I003", location: "LC 18" },
  { classNbr: "1060", courseId: "ICSI404", seatLimit: 35, instructorId: "I004", location: "LC 2" },
  { classNbr: "1061", courseId: "ICSI404", sectionType: "Discussion", seatLimit: 35, instructorId: null, location: "TBA", linkedTo: "1060" },
  { classNbr: "1070", courseId: "ICSI416", seatLimit: 30, instructorId: "I002", location: "LC 4", mode: "Hybrid" },
  { classNbr: "1080", courseId: "ICSI418Y", seatLimit: 30, instructorId: "I001", location: "BB 10" },
  { classNbr: "1090", courseId: "ICSI424", seatLimit: 1, instructorId: "I004", location: "LC 23" }, // only 1 seat, for testing section full
  { classNbr: "1100", courseId: "ICSI410", seatLimit: 35, instructorId: null, location: "TBA", mode: "Online" }, // no instructor yet
  { classNbr: "2001", courseId: "MATH111", seatLimit: 80, instructorId: "I003", location: "LC 1" },
  { classNbr: "2010", courseId: "MATH112", seatLimit: 80, instructorId: "I003", location: "LC 1" },
  { classNbr: "2020", courseId: "MATH220", seatLimit: 40, instructorId: "I002", location: "ES 140" },
  { classNbr: "2030", courseId: "MATH367", seatLimit: 40, instructorId: "I004", location: "ES 143" },
  { classNbr: "3001", courseId: "PHY140", seatLimit: 60, instructorId: "I001", location: "PH 129" },
  { classNbr: "4001", courseId: "WRI105", seatLimit: 25, instructorId: null, location: "HU 24" },
];
// Give each added catalog course a section with a stable class number.
const additionalSections = [
  ["5000", "MATH230"],
  ["5001", "MATH310"],
  ["5002", "MATH330"],
  ["5003", "STAT200"],
  ["5004", "STAT240"],
  ["5005", "STAT301"],
  ["5006", "STAT310"],
  ["5007", "STAT320"],
  ["5008", "STAT340"],
  ["5009", "STAT350"],
  ["5010", "PHY150"],
  ["5011", "PHY215"],
  ["5012", "PHY250"],
  ["5013", "PHY310"],
  ["5014", "PHY330"],
  ["5015", "PHY350"],
  ["5016", "PHY365"],
  ["5017", "AST101"],
  ["5018", "AST210"],
  ["5019", "AST230"],
  ["5020", "AST250"],
  ["5021", "AST320"],
];
for (const [classNbr, courseId] of additionalSections) {
  sections.push({ classNbr, courseId, seatLimit: 30, instructorId: null, location: "TBA" });
}
// Same meeting hours across two terms let us check that conflicts stay within a semester.
sections.push(
  { classNbr: "6020", courseId: "ICSI213", term: "Fall 2027", seatLimit: 45, instructorId: "I003", location: "LC 5" },
  { classNbr: "6030", courseId: "MATH367", term: "Fall 2027", seatLimit: 40, instructorId: "I004", location: "ES 143" }
);
for (const s of sections) {
  s.term = s.term || TERM;
  if (!s.sectionType) s.sectionType = "Lecture";
  if (!s.mode) s.mode = "In Person";
  if (!s.linkedTo) s.linkedTo = null;
}

// MEETS AT - one row per day a section meets (times are 24hr)
const meetingTimes = [];
function addMeetings(classNbr, days, start, end) {
  for (const day of days) {
    meetingTimes.push({ meetingId: classNbr + "-" + day, classNbr: classNbr, day: day, startTime: start, endTime: end });
  }
}
addMeetings("1001", ["Mon", "Wed"], "10:25", "11:45");
addMeetings("1002", ["Fri"], "10:25", "12:15");
addMeetings("1003", ["Fri"], "13:30", "15:20");
addMeetings("1010", ["Tue", "Thu"], "09:00", "10:20");
addMeetings("1020", ["Mon", "Wed"], "13:30", "14:50");
addMeetings("1030", ["Tue", "Thu"], "10:30", "11:50");
addMeetings("1040", ["Mon", "Wed"], "10:25", "11:45"); // same time as 1001
addMeetings("1050", ["Tue", "Thu"], "13:30", "14:50");
addMeetings("1060", ["Mon", "Wed"], "15:00", "16:20");
addMeetings("1061", ["Fri"], "15:00", "15:55");
addMeetings("1070", ["Tue", "Thu"], "15:00", "16:20");
addMeetings("1080", ["Mon", "Wed"], "16:30", "17:50");
addMeetings("1090", ["Tue", "Thu"], "16:30", "17:50");
// 1100 is online with no meeting times
addMeetings("2001", ["Mon", "Wed", "Fri"], "08:00", "08:55");
addMeetings("2010", ["Mon", "Wed", "Fri"], "09:20", "10:15");
addMeetings("2020", ["Tue", "Thu"], "09:00", "10:20"); // same time as 1010
addMeetings("2030", ["Mon", "Wed"], "13:30", "14:50"); // same time as 1020
addMeetings("3001", ["Tue", "Thu"], "12:00", "13:20");
addMeetings("4001", ["Mon", "Wed"], "12:00", "13:20");

const timeSlots = [["09:00", "10:20"], ["10:30", "11:50"], ["13:30", "14:50"]];
additionalSections.forEach(([classNbr], index) => {
  const days = index % 2 === 0 ? ["Mon", "Wed"] : ["Tue", "Thu"];
  const [start, end] = timeSlots[index % timeSlots.length];
  addMeetings(classNbr, days, start, end);
});

addMeetings("6020", ["Mon", "Wed"], "13:30", "14:50");
addMeetings("6030", ["Mon", "Wed"], "13:30", "14:50");

const students = [
  { studentId: "S001", name: "Fresh Frank", email: "frank@univ.edu", classStanding: "Freshman" },
  { studentId: "S002", name: "Sophie Second", email: "sophie@univ.edu", classStanding: "Sophomore" },
  { studentId: "S003", name: "Jordan Junior", email: "jordan@univ.edu", classStanding: "Junior" },
  { studentId: "S004", name: "Sam Senior", email: "sam@univ.edu", classStanding: "Senior" },
  { studentId: "S005", name: "Taylor Transfer", email: "taylor@univ.edu", classStanding: "Junior" },
  { studentId: "S006", name: "Riley Park", email: "riley@univ.edu", classStanding: "Freshman" },
  { studentId: "S007", name: "Alex Reed", email: "alex@univ.edu", classStanding: "Freshman" },
];

// DECLARES - which programs each student is in
const studentPrograms = [
  { studentId: "S001", programId: "CS-BS" },
  { studentId: "S002", programId: "CS-BS" },
  { studentId: "S002", programId: "MATH-MIN" },
  { studentId: "S003", programId: "CS-BS" },
  { studentId: "S004", programId: "CS-BS" },
  { studentId: "S005", programId: "CS-BS" },
  { studentId: "S005", programId: "MATH-MIN" },
  { studentId: "S006", programId: "PHY-BS" },
  { studentId: "S006", programId: "STAT-MIN" },
  { studentId: "S007", programId: "STAT-BS" },
  { studentId: "S007", programId: "AST-MIN" },
];

// COMPLETED - one row per course a student finished
const completedCourses = [
  { studentId: "S002", courseId: "ICSI201", grade: "B+", term: "Fall 2025" },
  { studentId: "S002", courseId: "MATH111", grade: "A-", term: "Fall 2025" },
  { studentId: "S002", courseId: "WRI105", grade: "A", term: "Fall 2025" },
  { studentId: "S002", courseId: "MATH112", grade: "C", term: "Spring 2026" },

  { studentId: "S003", courseId: "ICSI201", grade: "A", term: "Fall 2024" },
  { studentId: "S003", courseId: "MATH111", grade: "B", term: "Fall 2024" },
  { studentId: "S003", courseId: "MATH112", grade: "B-", term: "Spring 2025" },
  { studentId: "S003", courseId: "ICSI210", grade: "B", term: "Spring 2025" },
  { studentId: "S003", courseId: "ICSI213", grade: "B+", term: "Fall 2025" },
  { studentId: "S003", courseId: "ICSI333", grade: "D", term: "Spring 2026" }, // D doesnt count for prereqs

  { studentId: "S005", courseId: "ICSI201", grade: "A", term: "Fall 2025" },
  { studentId: "S005", courseId: "MATH111", grade: "A", term: "Fall 2025" },
  { studentId: "S005", courseId: "MATH112", grade: "B+", term: "Spring 2026" },
  { studentId: "S005", courseId: "ICSI213", grade: "A-", term: "Spring 2026" },
];
// S004 is almost done
for (const c of ["ICSI201", "ICSI210", "ICSI213", "ICSI311", "ICSI333", "ICSI403", "ICSI404", "MATH111", "MATH112", "ICSI410", "ICSI416"]) {
  completedCourses.push({ studentId: "S004", courseId: c, grade: "B", term: "Fall 2025" });
}

// some starting enrollments for testing
const enrollments = [
  { enrollmentId: "E001", studentId: "S003", classNbr: "1010", enrollDate: new Date(), status: "Enrolled" },
  { enrollmentId: "E002", studentId: "S003", classNbr: "1020", enrollDate: new Date(), status: "Dropped" },
  { enrollmentId: "E003", studentId: "S005", classNbr: "1020", enrollDate: new Date(), status: "Enrolled" },
  { enrollmentId: "E004", studentId: "S004", classNbr: "1090", enrollDate: new Date(), status: "Enrolled" }, // takes the only seat in 424
];

const data = {
  courses: courses,
  prerequisites: prerequisites,
  programs: programs,
  program_requirements: programRequirements,
  instructors: instructors,
  sections: sections,
  meeting_times: meetingTimes,
  students: students,
  student_programs: studentPrograms,
  completed_courses: completedCourses,
  enrollments: enrollments,
};

for (const [collection, rows] of Object.entries(require("./expandedCatalog"))) {
  data[collection].push(...rows);
}

// Illustrative catalog attributes for the sample programs.
const { categories } = require("./generalEducation");
const genEd = Object.fromEntries(Object.entries(categories).flatMap(([name, ids]) => ids.map(id => [id, name])));
for (const course of courses) {
  course.school = course.subject === "ICSI" ? "College of Engineering and Applied Sciences" : "College of Arts and Sciences";
  course.genEd = genEd[course.courseId] || "None designated";
  course.grading = "Letter grade";
}
for (const section of sections) section.session = section.classNbr === "1100" ? "6-week session" : "Full term";

async function seed() {
  try {
    await connectDB();
    for (const name in data) {
      await db.collection(name).deleteMany({});
      await db.collection(name).insertMany(data[name]);
      console.log("Added " + data[name].length + " to " + name);
    }
    console.log("Done seeding");
  } catch (error) {
    console.log("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

if (require.main === module) seed();
module.exports = { courses, sections };
