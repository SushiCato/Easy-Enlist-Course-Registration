// Run with: node seed.js   (wipes and reloads all test data)
const mongoose = require("mongoose");
const connectDB = require("./db");
const { Program, Course, Instructor, Section, Student, Enrollment } = require("./models");

const TERM = "Spring 2027";

const courses = [
  { courseId: "ICSI201", subject: "ICSI", courseNumber: "201", title: "Introduction to Computer Science", credits: 4, description: "Programming fundamentals in Java.", prereqs: [] },
  { courseId: "ICSI210", subject: "ICSI", courseNumber: "210", title: "Discrete Structures", credits: 3, description: "Logic, sets, proofs, and combinatorics.", prereqs: [{ courseId: "MATH112", reqType: "Coreq", minGrade: "C" }] },
  { courseId: "ICSI213", subject: "ICSI", courseNumber: "213", title: "Data Structures", credits: 4, description: "Lists, stacks, queues, trees, and hashing.", prereqs: [{ courseId: "ICSI201", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "ICSI311", subject: "ICSI", courseNumber: "311", title: "Principles of Programming Languages", credits: 3, description: "Language design and paradigms.", prereqs: [{ courseId: "ICSI213", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "ICSI333", subject: "ICSI", courseNumber: "333", title: "System Fundamentals", credits: 3, description: "C programming and Unix systems.", prereqs: [{ courseId: "ICSI213", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "ICSI403", subject: "ICSI", courseNumber: "403", title: "Design and Analysis of Algorithms", credits: 3, description: "Algorithm design and complexity.", prereqs: [{ courseId: "ICSI210", reqType: "Prereq", minGrade: "C" }, { courseId: "ICSI213", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "ICSI404", subject: "ICSI", courseNumber: "404", title: "Computer Organization", credits: 3, description: "Digital logic, datapaths, and CPU design.", prereqs: [{ courseId: "ICSI333", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "ICSI416", subject: "ICSI", courseNumber: "416", title: "Computer Communication Networks", credits: 3, description: "Network protocols and the Internet stack.", prereqs: [{ courseId: "ICSI333", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "ICSI418Y", subject: "ICSI", courseNumber: "418Y", title: "Software Engineering", credits: 3, description: "Team software projects and process.", prereqs: [{ courseId: "ICSI311", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "ICSI424", subject: "ICSI", courseNumber: "424", title: "Computer Security", credits: 3, description: "Security principles, attacks, and defenses.", prereqs: [{ courseId: "ICSI333", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "ICSI410", subject: "ICSI", courseNumber: "410", title: "Database Systems", credits: 3, description: "Relational models, SQL, and design.", prereqs: [{ courseId: "ICSI213", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "MATH111", subject: "MATH", courseNumber: "111", title: "Calculus I", credits: 4, description: "Limits, derivatives, and integrals.", prereqs: [] },
  { courseId: "MATH112", subject: "MATH", courseNumber: "112", title: "Calculus II", credits: 4, description: "Integration techniques and series.", prereqs: [{ courseId: "MATH111", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "MATH220", subject: "MATH", courseNumber: "220", title: "Linear Algebra", credits: 3, description: "Vectors, matrices, and linear maps.", prereqs: [{ courseId: "MATH112", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "MATH367", subject: "MATH", courseNumber: "367", title: "Probability", credits: 3, description: "Probability theory and distributions.", prereqs: [{ courseId: "MATH112", reqType: "Prereq", minGrade: "C" }] },
  { courseId: "PHY140", subject: "PHY", courseNumber: "140", title: "Physics I: Mechanics", credits: 3, description: "Kinematics, forces, and energy.", prereqs: [{ courseId: "MATH111", reqType: "Coreq", minGrade: "C" }] },
  { courseId: "WRI105", subject: "WRI", courseNumber: "105", title: "Writing and Critical Inquiry", credits: 3, description: "Academic writing gen-ed.", prereqs: [] },
];

const programs = [
  {
    programId: "CS-BS", programName: "Computer Science", programType: "Major",
    requires: [
      ...["ICSI201", "ICSI210", "ICSI213", "ICSI311", "ICSI333", "ICSI403", "ICSI404", "MATH111", "MATH112"].map((c) => ({ courseId: c, category: "Core" })),
      ...["ICSI410", "ICSI416", "ICSI418Y", "ICSI424"].map((c) => ({ courseId: c, category: "Elective" })),
    ],
  },
  {
    programId: "MATH-MIN", programName: "Mathematics", programType: "Minor",
    requires: ["MATH111", "MATH112", "MATH220", "MATH367"].map((c) => ({ courseId: c, category: "Core" })),
  },
];

const instructors = [
  { instructorId: "I001", name: "Dr. Alice Chen", email: "achen@univ.edu" },
  { instructorId: "I002", name: "Dr. Brian Patel", email: "bpatel@univ.edu" },
  { instructorId: "I003", name: "Dr. Carmen Lopez", email: "clopez@univ.edu" },
  { instructorId: "I004", name: "Dr. David Kim", email: "dkim@univ.edu" },
];

// helper: build meeting times like mt("1001", ["Mon","Wed"], "10:25", "11:45")
const mt = (nbr, days, start, end) =>
  days.map((d, i) => ({ meetingId: `${nbr}-${i + 1}`, day: d, startTime: start, endTime: end }));

const MW = ["Mon", "Wed"], TTh = ["Tue", "Thu"], MWF = ["Mon", "Wed", "Fri"];

const sections = [
  // ICSI201 lecture with 2 linked labs (tests LINKED TO / pick-a-lab flow)
  { classNbr: "1001", courseId: "ICSI201", sectionType: "Lecture", seatLimit: 60, instructorId: "I001", location: "LC 7", meetingTimes: mt("1001", MW, "10:25", "11:45") },
  { classNbr: "1002", courseId: "ICSI201", sectionType: "Lab", seatLimit: 30, instructorId: "I001", location: "UAB 120", linkedTo: "1001", meetingTimes: mt("1002", ["Fri"], "10:25", "12:15") },
  { classNbr: "1003", courseId: "ICSI201", sectionType: "Lab", seatLimit: 30, instructorId: "I001", location: "UAB 120", linkedTo: "1001", meetingTimes: mt("1003", ["Fri"], "13:30", "15:20") },
  { classNbr: "1010", courseId: "ICSI210", seatLimit: 40, instructorId: "I002", location: "LC 12", meetingTimes: mt("1010", TTh, "09:00", "10:20") },
  { classNbr: "1020", courseId: "ICSI213", seatLimit: 45, instructorId: "I003", location: "LC 5", meetingTimes: mt("1020", MW, "13:30", "14:50") },
  { classNbr: "1030", courseId: "ICSI311", seatLimit: 35, instructorId: "I002", location: "BB 129", meetingTimes: mt("1030", TTh, "10:30", "11:50") },
  { classNbr: "1040", courseId: "ICSI333", seatLimit: 40, instructorId: "I004", location: "LC 3B", meetingTimes: mt("1040", MW, "10:25", "11:45") }, // conflicts with 1001
  { classNbr: "1050", courseId: "ICSI403", seatLimit: 35, instructorId: "I003", location: "LC 18", meetingTimes: mt("1050", TTh, "13:30", "14:50") },
  { classNbr: "1060", courseId: "ICSI404", seatLimit: 35, instructorId: "I004", location: "LC 2", meetingTimes: mt("1060", MW, "15:00", "16:20") },
  { classNbr: "1061", courseId: "ICSI404", sectionType: "Discussion", seatLimit: 35, instructorId: null, location: "TBA", linkedTo: "1060", meetingTimes: mt("1061", ["Fri"], "15:00", "15:55") },
  { classNbr: "1070", courseId: "ICSI416", seatLimit: 30, instructorId: "I002", location: "LC 4", mode: "Hybrid", meetingTimes: mt("1070", TTh, "15:00", "16:20") },
  { classNbr: "1080", courseId: "ICSI418Y", seatLimit: 30, instructorId: "I001", location: "BB 10", meetingTimes: mt("1080", MW, "16:30", "17:50") },
  { classNbr: "1090", courseId: "ICSI424", seatLimit: 1, instructorId: "I004", location: "LC 23", meetingTimes: mt("1090", TTh, "16:30", "17:50") }, // 1 seat: tests "section full" / NFR-04
  { classNbr: "1100", courseId: "ICSI410", seatLimit: 35, instructorId: null, location: "TBA", mode: "Online", meetingTimes: [] }, // TBA instructor, async online
  { classNbr: "2001", courseId: "MATH111", seatLimit: 80, instructorId: "I003", location: "LC 1", meetingTimes: mt("2001", MWF, "08:00", "08:55") },
  { classNbr: "2010", courseId: "MATH112", seatLimit: 80, instructorId: "I003", location: "LC 1", meetingTimes: mt("2010", MWF, "09:20", "10:15") },
  { classNbr: "2020", courseId: "MATH220", seatLimit: 40, instructorId: "I002", location: "ES 140", meetingTimes: mt("2020", TTh, "09:00", "10:20") }, // conflicts with 1010
  { classNbr: "2030", courseId: "MATH367", seatLimit: 40, instructorId: "I004", location: "ES 143", meetingTimes: mt("2030", MW, "13:30", "14:50") }, // conflicts with 1020
  { classNbr: "3001", courseId: "PHY140", seatLimit: 60, instructorId: "I001", location: "PH 129", meetingTimes: mt("3001", TTh, "12:00", "13:20") },
  { classNbr: "4001", courseId: "WRI105", seatLimit: 25, instructorId: null, location: "HU 24", meetingTimes: mt("4001", MW, "12:00", "13:20") },
].map((s) => ({ term: TERM, sectionType: "Lecture", mode: "In Person", linkedTo: null, ...s }));

const students = [
  { studentId: "S001", name: "Fresh Frank", email: "frank@univ.edu", classStanding: "Freshman", programs: ["CS-BS"], completed: [] },
  { studentId: "S002", name: "Sophie Second", email: "sophie@univ.edu", classStanding: "Sophomore", programs: ["CS-BS", "MATH-MIN"],
    completed: [
      { courseId: "ICSI201", grade: "B+", term: "Fall 2025" },
      { courseId: "MATH111", grade: "A-", term: "Fall 2025" },
      { courseId: "WRI105", grade: "A", term: "Fall 2025" },
      { courseId: "MATH112", grade: "C", term: "Spring 2026" },
    ] },
  { studentId: "S003", name: "Jordan Junior", email: "jordan@univ.edu", classStanding: "Junior", programs: ["CS-BS"],
    completed: [
      { courseId: "ICSI201", grade: "A", term: "Fall 2024" },
      { courseId: "MATH111", grade: "B", term: "Fall 2024" },
      { courseId: "MATH112", grade: "B-", term: "Spring 2025" },
      { courseId: "ICSI210", grade: "B", term: "Spring 2025" },
      { courseId: "ICSI213", grade: "B+", term: "Fall 2025" },
      { courseId: "ICSI333", grade: "D", term: "Spring 2026" }, // below C: does NOT satisfy prereqs
    ] },
  { studentId: "S004", name: "Sam Senior", email: "sam@univ.edu", classStanding: "Senior", programs: ["CS-BS"],
    completed: ["ICSI201", "ICSI210", "ICSI213", "ICSI311", "ICSI333", "ICSI403", "ICSI404", "MATH111", "MATH112", "ICSI410", "ICSI416"]
      .map((c) => ({ courseId: c, grade: "B", term: "Fall 2025" })) },
  { studentId: "S005", name: "Taylor Transfer", email: "taylor@univ.edu", classStanding: "Junior", programs: ["CS-BS", "MATH-MIN"],
    completed: [
      { courseId: "ICSI201", grade: "A", term: "Fall 2025" },
      { courseId: "MATH111", grade: "A", term: "Fall 2025" },
      { courseId: "MATH112", grade: "B+", term: "Spring 2026" },
      { courseId: "ICSI213", grade: "A-", term: "Spring 2026" },
    ] },
];

// Existing enrollments so conflict filter (US-03) and "section full" have something to work with
const enrollments = [
  { enrollmentId: "E001", studentId: "S003", classNbr: "1010", status: "Enrolled" }, // TTh 9:00
  { enrollmentId: "E002", studentId: "S003", classNbr: "1020", status: "Dropped" },  // dropped: seat freed
  { enrollmentId: "E003", studentId: "S005", classNbr: "1020", status: "Enrolled" }, // MW 13:30
  { enrollmentId: "E004", studentId: "S004", classNbr: "1090", status: "Enrolled" }, // takes the only seat in ICSI424
];

(async () => {
  try {
    await connectDB();
    await Promise.all([Program, Course, Instructor, Section, Student, Enrollment].map((M) => M.deleteMany({})));
    await Course.insertMany(courses);
    await Program.insertMany(programs);
    await Instructor.insertMany(instructors);
    await Section.insertMany(sections);
    await Student.insertMany(students);
    await Enrollment.insertMany(enrollments);
    console.log(`Seeded ${courses.length} courses, ${sections.length} sections, ${students.length} students, ${enrollments.length} enrollments`);
  } catch (err) {
    console.error("Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
  }
})();
