// Fictional sample curricula and offerings for the sample catalog.
const subjects = { ICSI: "Computer Science", MATH: "Mathematics", PHY: "Physics", STAT: "Statistics", AST: "Astronomy" };
const subjectsAndCourses = {
  ICSI: [[225, "Web Programming"], [275, "Human-Computer Interaction"], [345, "Operating Systems"], [380, "Artificial Intelligence"], [425, "Distributed Computing"]],
  MATH: [[240, "Mathematical Reasoning"], [255, "Combinatorics"], [315, "Abstract Algebra"], [335, "Optimization"], [355, "Real Analysis"]],
  PHY: [[160, "Experimental Methods"], [220, "Waves and Optics"], [265, "Electronics"], [345, "Solid State Physics"], [375, "Particle Physics"]],
  STAT: [[215, "Data Visualization"], [265, "Survey Design"], [335, "Bayesian Statistics"], [360, "Statistical Learning"], [380, "Applied Stochastic Models"]],
  AST: [[150, "Solar System Astronomy"], [245, "Astronomical Instrumentation"], [270, "Galactic Structure"], [315, "Exoplanets"], [345, "Stellar Evolution"]]
};

const requirements = {
  "CS-BS": { Core: ["ICSI345"], Elective: ["ICSI225", "ICSI275", "ICSI380", "ICSI425"] },
  "MATH-MIN": { Core: ["MATH240"], Elective: ["MATH255", "MATH315", "MATH335", "MATH355"] },
  "PHY-BS": { Core: ["PHY160", "PHY220"], Elective: ["PHY265", "PHY345", "PHY375"] },
  "STAT-BS": { Core: ["STAT215", "STAT265"], Elective: ["STAT335", "STAT360", "STAT380", "MATH335"] },
  "AST-MIN": { Core: ["AST150"], Elective: ["AST245", "AST270", "AST315", "AST345"] },
  "STAT-MIN": { Core: ["STAT215"], Elective: ["STAT265", "STAT335", "STAT360"] }
};

const courses = [], program_requirements = [], sections = [], meeting_times = [];
for (const [subject, entries] of Object.entries(subjectsAndCourses)) {
  for (const [number, title] of entries) {
    courses.push({ courseId: subject + number, courseNumber: String(number), subject,
      subjectName: subjects[subject], title, credits: 3, description: title + "." });
  }
}
for (const [programId, categories] of Object.entries(requirements)) {
  for (const [category, ids] of Object.entries(categories)) {
    for (const courseId of ids) program_requirements.push({ programId, courseId, category });
  }
}

function offer(classNbr, courseId, days, startTime, endTime, location, sectionType = "Lecture", linkedTo = null, term = "Spring 2027") {
  sections.push({ classNbr, courseId, sectionType, linkedTo, term, location, mode: "In Person", instructorId: null, seatLimit: 32 });
  for (const day of days) meeting_times.push({ meetingId: classNbr + "-" + day, classNbr, day, startTime, endTime });
}
const mw = ["Mon", "Wed"], tt = ["Tue", "Thu"];
const slots = [[mw, "09:00", "10:20"], [tt, "11:00", "12:20"], [mw, "15:00", "16:20"], [tt, "14:00", "15:20"]];
for (const course of courses) {
  const subjectIndex = Object.keys(subjects).indexOf(course.subject);
  const number = Number(course.courseNumber);
  // ID is stable when courses are added to the catalog.
  const id = String(70000 + subjectIndex * 1000 + number);
  offer(id, course.courseId, ...slots[number % slots.length], "LC " + (10 + subjectIndex));
}
// A second lecture of the same course has its own time and linked options.
offer("81001", "PHY160", tt, "11:00", "12:20", "PH 201");
offer("81002", "ICSI225", tt, "16:00", "17:20", "LC 12");
offer("81003", "MATH240", mw, "12:00", "13:20", "ES 142");
offer("81004", "STAT215", mw, "10:30", "11:50", "ES 145");
offer("81005", "AST150", tt, "09:00", "10:20", "PH 230");
offer("81006", "ICSI213", tt, "15:00", "16:20", "LC 5");
offer("81007", "PHY220", mw, "16:00", "17:20", "PH 220", "Lecture", null, "Fall 2027");

// Alternative Calculus II time for testing same-semester corequisite choices.
offer("81008", "MATH112", ["Tue", "Thu"], "14:00", "15:20", "ES 140");

// The one-seat writing tutorial is full; section 4001 of the same course is open.
sections.push({ classNbr: "81009", courseId: "WRI105", sectionType: "Lecture", linkedTo: null,
  term: "Spring 2027", location: "HU 24", mode: "In Person", instructorId: null, seatLimit: 1 });
meeting_times.push({ meetingId: "81009-Fri", classNbr: "81009", day: "Fri", startTime: "11:00", endTime: "11:55" });
const enrollments = [{ enrollmentId: "DEMO-WRI105-81009", studentId: "S007", classNbr: "81009",
  enrollDate: new Date("2026-12-01T12:00:00Z"), status: "Enrolled" }];

function labAndDiscussion(parent, base) {
  offer(String(base), "PHY160", ["Fri"], "09:00", "10:50", "PH 110", "Lab", parent);
  offer(String(base + 1), "PHY160", ["Mon"], "13:30", "15:20", "PH 112", "Lab", parent);
  offer(String(base + 2), "PHY160", ["Tue"], "09:00", "09:55", "PH 201", "Discussion", parent);
  offer(String(base + 3), "PHY160", ["Fri"], "13:30", "14:25", "PH 203", "Discussion", parent);
}
labAndDiscussion("72160", 82000);
labAndDiscussion("81001", 82010);
for (const [parent, courseId, type, base] of [
  ["72265", "PHY265", "Lab", 82100], ["74245", "AST245", "Lab", 82110],
  ["73265", "STAT265", "Discussion", 82120], ["70225", "ICSI225", "Lab", 82130],
  ["81002", "ICSI225", "Lab", 82140]
]) {
  offer(String(base), courseId, ["Fri"], "10:00", "11:20", "Lab 101", type, parent);
  offer(String(base + 1), courseId, ["Fri"], "14:00", "15:20", "Lab 102", type, parent);
}
const prerequisites = [
  ["ICSI345", "ICSI333"], ["ICSI380", "ICSI213"], ["ICSI425", "ICSI416"], ["MATH315", "MATH240"],
  ["MATH355", "MATH112"], ["PHY345", "PHY215"], ["PHY375", "PHY215"], ["STAT360", "STAT310"],
  ["AST345", "AST230"]
].map(([courseId, requiredCourseId]) => ({ courseId, requiredCourseId, reqType: "Prereq", minGrade: "C" }));

module.exports = { courses, sections, meeting_times, program_requirements, prerequisites, enrollments };
