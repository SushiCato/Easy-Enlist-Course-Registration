/* Displays info about individual course section,
instructor, meeting times, location, credits,
& seat availability */

function CourseCard({ course }) {
    return (
        <div className="course-card">
            <div className="course-header">
                <div>
                    <h3>{course.code} - {course.name}</h3>
                    <p>
                        Class #{course.classNumber} |
                        {course.type} | {course.credits} Credits
                    </p>
                </div>

                <span className={
                    course.seats > 0
                        ? 'status-open'
                        : 'status-closed'
                }>
                    {course.seats > 0 ? 'Open' : 'Closed'}
                </span>
            </div>

            <div className="course-details">
                <div>
                    <strong>Instructor</strong>
                    <p>{course.instructor}</p>
                </div>

                <div>
                    <strong>Meeting Days</strong>
                    <p>{course.days}</p>
                </div>

                <div>
                    <strong>Meeting Time</strong>
                    <p>{course.time}</p>
                </div>

                <div>
                    <strong>Location</strong>
                    <p>{course.location}</p>
                </div>

                <div>
                    <strong>Available Seats</strong>
                    <p>{course.seats}</p>
                </div>

                <div>
                    <strong>Semester</strong>
                    <p>{course.semester}</p>
                </div>
            </div>
        </div>
    );
}

export default CourseCard;
