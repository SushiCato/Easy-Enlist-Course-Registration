# Database structure

| Collection | Records |
| --- | --- |
| `students` | Student accounts |
| `programs`, `student_programs` | Majors, minors, and each student's declared programs |
| `courses`, `program_requirements` | Course descriptions, credits, and core or elective requirements |
| `prerequisites` | Prerequisite and corequisite relationships between courses |
| `sections`, `meeting_times`, `instructors` | Semester offerings, meeting days and times, and instructor assignments |
| `completed_courses` | Student course history |
| `enrollments` | Student registrations and their enrollment status |

A linked lab or discussion stores the class number of its lecture in `linkedTo`. Available seats are the section limit minus active enrollments. Dropping a section changes its enrollment status to `Dropped`, which frees the seat.
