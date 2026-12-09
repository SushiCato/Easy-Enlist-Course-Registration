
const { db } = require("../db");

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

            // Format the course information for the frontend.
            return {
                id: section.classNbr,
                code: `${course.subject} ${course.courseNumber}`,
                name: course.title,
                subject: course.subject,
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
        res.json(results);

    } catch (error) {
        console.error("Course search failed:", error);

        res.status(500).json({
            error: "Failed to retrieve courses"
        });
    }
}

module.exports = { searchCourses };