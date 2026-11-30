# Easy Enlist: Database (US-01, US-02)

## Setup
1. `cd server && npm install`
2. Copy `.env.example` to `.env` and paste the MongoDB Atlas connection string.
3. `npm run seed` loads the test data (wipes the database first).
4. `npm run test:db` checks the helper functions.

## Collections (match the Milestone 3 ERD)
| Model | Key | Main fields |
|---|---|---|
| Program | programId | programName, programType (Major/Minor), requires[ {courseId, category} ] |
| Course | courseId | subject, courseNumber, title, credits, description, prereqs[ {courseId, reqType, minGrade} ] |
| Instructor | instructorId | name, email |
| Section | classNbr | courseId, term, sectionType, mode, location, seatLimit, instructorId (null = TBA), linkedTo (lab/disc -> lecture), meetingTimes[ {day, startTime, endTime} ] |
| Student | studentId | name, email, classStanding, programs[], completed[ {courseId, grade, term} ] |
| Enrollment | enrollmentId | studentId, classNbr, enrollDate, status (Enrolled/Dropped) |

Notes
- All links use the string IDs above (e.g. `courseId: "ICSI213"`), not Mongo `_id`.
- Times are `"HH:MM"` 24-hour strings, so you can compare them as strings.
- Seats left = `seatLimit` minus the count of Enrollments with `status: "Enrolled"` for that classNbr. Seats left is calculated, not stored.
- Dropping a course sets `status: "Dropped"` instead of deleting the Enrollment.

## Helper functions: `utils/requirements.js`
- `getRemainingRequired(studentId)` returns `[ {courseId, category, programs} ]`, the courses still needed (US-01)
- `checkPrereqs(studentId, courseId, plannedCourseIds?)` returns `{ eligible, missing: [...] }` (US-02)

## Test students
| ID | Who | Good for testing |
|---|---|---|
| S001 | Freshman, CS, nothing completed | Prereq blocked; everything is still "needed" |
| S002 | Sophomore, CS + Math minor | Normal case |
| S003 | Junior, D in ICSI333 | Grade below the minimum does not count; enrolled TTh 9:00 (conflicts with MATH220) |
| S004 | Senior, almost done | Short "still needed" list; holds the only seat in ICSI424 |
| S005 | Junior transfer, CS + Math minor | Enrolled MW 13:30 (conflicts with MATH367) |

## Built-in test cases
- ICSI424 (classNbr 1090) has 1 seat, already taken, so it tests "section full".
- ICSI201 lecture 1001 has linked labs 1002 and 1003, so it tests the pick-a-lab flow.
- ICSI404 discussion 1061 and ICSI410 have no instructor (TBA).
- ICSI210 has MATH112 as a corequisite.
