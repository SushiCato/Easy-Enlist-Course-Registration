
const { db } = require("../db");

const { getProgramRequirements, evaluatePrereqs } = require("../utils/requirements");

// Retrieves course sections and their associated information
// from MongoDB for the course search interface.
async function searchCourses(req, res) {
    try {
        // Retrieve records from the database collections.
        const courses = await db.collection("courses").find().toArray();
        const sections = await db.collection("sections").find().toArray();
        const instructors = await db.collection("instructors").find().toArray();
        const meetings = await db.collection("meeting_times").find().toArray();

        // Retrieve only active enrollments.
        const enrollments = await db.collection("enrollments")
            .find({ status: "Enrolled" }).toArray();

        const { studentId } = req.user;
        const programs = await getProgramRequirements(studentId);
        const history = await db.collection("completed_courses").find({ studentId }).toArray();
        const completedIds = new Set(history.filter(r => r.grade !== "F").map(r => r.courseId));
        const rules = await db.collection("prerequisites").find().toArray();
        const enrolledIds = new Set(enrollments.filter(r => r.studentId === studentId).map(r => r.classNbr));
        const registered = sections.filter(s => enrolledIds.has(s.classNbr));
        const requirementsByCourse = new Map();
        const degreePrograms = [];
        for (const program of programs) {
            const electives = program.requirements.filter(row => row.category === "Elective");
            const earned = electives.filter(row => completedIds.has(row.courseId)).length;
            const electiveTarget = program.electiveCoursesRequired ?? electives.length;
            degreePrograms.push({
                id: program.programId, name: program.programName, type: program.programType, electiveTarget,
                requirements: program.requirements.map(({ courseId, category }) => ({ courseId, category }))
            });
            for (const { courseId, category } of program.requirements) {
                if (!requirementsByCourse.has(courseId)) requirementsByCourse.set(courseId, []);
                requirementsByCourse.get(courseId).push({
                    programId: program.programId,
                    program: program.programName + " " + program.programType,
                    category,
                    earned,
                    electiveTarget
                });
            }
        }

        // Combine related records for each course section.
        const results = sections.map(section => {

            // Find the corresponding course.
            const course = courses.find(
                c => c.courseId === section.courseId
            );

            if (!course) return null;

            // Find the instructor assigned to the section.
            const instructor = instructors.find(
                i => i.instructorId === section.instructorId
            );

            // Retrieve the section's meeting days and times.
            const meetingTimes = meetings.filter(
                m => m.classNbr === section.classNbr
            );

            // Calculate the number of occupied seats.
            const enrolledCount = enrollments.filter(
                e => e.classNbr === section.classNbr
            ).length;

            const courseRules = rules.filter(rule => rule.courseId === course.courseId);
            const sameTerm = registered.filter(s => s.term === section.term).map(s => s.courseId);
            const { missing } = evaluatePrereqs(courseRules, history, sameTerm);
            // Format the course information for the frontend.
            return {
                id: section.classNbr,
                courseId: course.courseId,
                linkedTo: section.linkedTo || null,
                meetings: meetingTimes.map(({ day, startTime, endTime }) => ({ day, startTime, endTime })),
                registered: enrolledIds.has(section.classNbr),
                missing,
                rules: courseRules.map(r => ({ courseId: r.requiredCourseId, type: r.reqType, minGrade: r.minGrade,
                    met: !missing.some(m => m.courseId === r.requiredCourseId && m.reqType === r.reqType) })),
                description: course.description || "No description listed.",
                department: course.department || course.subjectName || course.subject,
                school: course.school || "Not listed",
                grading: course.grading || "Not listed",
                level: course.level || (parseInt(course.courseNumber, 10) >= 400 ? "Advanced undergraduate" : "Undergraduate"),
                session: section.session || "Not listed",
                genEd: course.genEd || "Not listed",
                mode: section.mode || "Not listed",
                capacity: section.seatLimit,
                code: `${course.subject} ${course.courseNumber}`,
                name: course.title,
                subject: course.subject,
                subjectName: course.subjectName || course.subject,
                requirements: requirementsByCourse.get(course.courseId) || [],
                semester: section.term,
                credits: course.credits,
                classNumber: section.classNbr,
                instructor: instructor ? instructor.name : "TBA",
                days: meetingTimes.map(m => m.day).join(", ") || "TBA",
                time: [...new Set(meetingTimes.map(
                    m => `${m.startTime} - ${m.endTime}`
                ))].join(", ") || "TBA",
                location: section.location,
                type: section.sectionType,
                seats: Math.max(0, section.seatLimit - enrolledCount)
            };
        }).filter(Boolean);

        // Send the formatted course records to the frontend.
        res.json({
            studentId, degreePrograms, courses: results, completed: [...completedIds],
            major: programs.find(p => p.programType === "Major")?.programId || "",
            minor: programs.find(p => p.programType === "Minor")?.programId || ""
        });

    } catch (error) {
        console.error("Course search failed:", error);

        res.status(500).json({
            error: "Failed to retrieve courses"
        });
    }
}

module.exports = { searchCourses };
