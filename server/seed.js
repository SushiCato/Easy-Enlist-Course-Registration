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
];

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

const programs = [
  { programId: "CS-BS", programName: "Computer Science", programType: "Major" },
  { programId: "MATH-MIN", programName: "Mathematics", programType: "Minor" },
];

// REQUIRES - one row per program -> course
const programRequirements = [];
for (const c of ["ICSI201", "ICSI210", "ICSI213", "ICSI311", "ICSI333", "ICSI403", "ICSI404", "MATH111", "MATH112"]) {
  programRequirements.push({ programId: "CS-BS", courseId: c, category: "Core" });
}
for (const c of ["ICSI410", "ICSI416", "ICSI418Y", "ICSI424"]) {
  programRequirements.push({ programId: "CS-BS", courseId: c, category: "Elective" });
}
for (const c of ["MATH111", "MATH112", "MATH220", "MATH367"]) {
  programRequirements.push({ programId: "MATH-MIN", courseId: c, category: "Core" });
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
for (const s of sections) {
  s.term = TERM;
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

const students = [
  { studentId: "S001", name: "Fresh Frank", email: "frank@univ.edu", classStanding: "Freshman" },
  { studentId: "S002", name: "Sophie Second", email: "sophie@univ.edu", classStanding: "Sophomore" },
  { studentId: "S003", name: "Jordan Junior", email: "jordan@univ.edu", classStanding: "Junior" },
  { studentId: "S004", name: "Sam Senior", email: "sam@univ.edu", classStanding: "Senior" },
  { studentId: "S005", name: "Taylor Transfer", email: "taylor@univ.edu", classStanding: "Junior" },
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
  } finally {
    await client.close();
  }
}

seed();
