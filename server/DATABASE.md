# Database

## Setup
1. `cd server` then `npm install`
2. Make a `.env` file in `server/` with `MONGO_URI=...` (I'll send it, don't commit it)
3. `npm run seed` to load the test data
4. `npm run test:db` to test the helper functions

## Connecting
Same as the lecture, using the mongodb driver:
```js
const { db } = require("./db");
const courses = await db.collection("courses").find({ subject: "ICSI" }).toArray();
const course = await db.collection("courses").findOne({ courseId: "ICSI213" });
```

## Collections (from our ERD)
Entities
- **students** - studentId (PK), name, email, classStanding
- **programs** - programId (PK), programName, programType (Major/Minor)
- **courses** - courseId (PK), subject, courseNumber, title, credits, description
- **sections** - classNbr (PK), courseId (FK), term, sectionType, mode, location, seatLimit, instructorId (FK), linkedTo
- **instructors** - instructorId (PK), name, email
- **meeting_times** - meetingId (PK), classNbr (FK), day, startTime, endTime

Relationships
- **enrollments** - enrollmentId (PK), studentId (FK), classNbr (FK), enrollDate, status
- **completed_courses** - studentId (FK), courseId (FK), grade, term
- **student_programs** - studentId (FK), programId (FK)
- **program_requirements** - programId (FK), courseId (FK), category (Core/Elective)
- **prerequisites** - courseId (FK), requiredCourseId (FK), reqType (Prereq/Coreq), minGrade

Notes:
- Times are 24hr strings like "13:30", one row per day the section meets
- Seats left isn't stored. It's seatLimit minus the enrollments with status "Enrolled"
- Dropping a class sets status to "Dropped", don't delete it
- Labs/discussions have `linkedTo` set to their lecture's classNbr
- instructorId null = TBA

## Helper functions (utils/requirements.js)
- `getRemainingRequired(studentId)` - courses the student still needs (US-01)
- `checkPrereqs(studentId, courseId, plannedCourseIds)` - returns `{ eligible, missing }` (US-02)

## Test students
- S001 - freshman, nothing completed
- S002 - sophomore, CS major + math minor
- S003 - junior, got a D in ICSI333 so it doesn't count. Enrolled in 1010 (TTh 9:00)
- S004 - senior, almost done. Has the only seat in ICSI424
- S005 - junior, CS + math minor. Enrolled in 1020 (MW 13:30)

## Good for testing
- ICSI424 (1090) only has 1 seat and it's taken -> section full
- ICSI201 (1001) has 2 labs (1002, 1003)
- MATH220 conflicts with 1010, MATH367 conflicts with 1020
- ICSI210 has MATH112 as a coreq
