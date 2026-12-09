/* Displays info about individual course section,
instructor, meeting times, location, credits,
& seat availability */

function CourseCard({ course, missing, addToCart, isAdded, showRequirements, groupCount, taken, markCompleted, busy }) {
    const corequisites = missing.filter(rule => rule.reqType === 'Coreq');
    return (
        <div className="course-card">
            <div className="course-header">
                <div>
                    <h3>{course.code} - {course.name}</h3>
                    <p>
                        Class #{course.classNumber} |
                        {course.type} | {course.credits} Credits
                        {groupCount > 0 && ` | ${groupCount} additional section${groupCount === 1 ? '' : 's'} required`}
                        {corequisites.length > 0 && ` | ${corequisites.length} corequisite ${corequisites.length === 1 ? 'class' : 'classes'} needed`}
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

            {showRequirements && course.requirements.map(requirement => (
                <p key={requirement.program}>
                    <strong>{requirement.program}</strong>
                    {' · '}{requirement.category}
                    {requirement.category === 'Elective' && (
                        <> · {Math.min(requirement.earned, requirement.electiveTarget)} of {requirement.electiveTarget} fulfilled ({Math.max(0, requirement.electiveTarget - requirement.earned)} still needed)</>
                    )}
                </p>
            ))}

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
                    <p>{course.seats} of {course.capacity}</p>
                </div>

                <div>
                    <strong>Semester</strong>
                    <p>{course.semester}</p>
                </div>
            </div>

            <details className="catalog-details"><summary>Course information</summary>
                <p>{course.description}</p>
                <div className="course-details">
                    {Object.entries({ School: course.school, Department: course.department, Level: course.level,
                        Grading: course.grading, Session: course.session, 'Instruction mode': course.mode,
                        'General education': course.genEd }).map(([label, value]) =>
                        <div key={label}><strong>{label}</strong><p>{value}</p></div>)}
                </div>
                <h4>Prerequisites and corequisites</h4>
                {!course.rules.length && <p>None required.</p>}
                {course.rules.map(rule => <p key={rule.type + rule.courseId}>
                    {rule.type === 'Coreq' ? 'Corequisite' : 'Prerequisite'} · {rule.courseId} · {
                        rule.met ? 'Met' : missing.some(m => m.courseId === rule.courseId && m.reqType === rule.type) ? 'Still needed' : 'In this semester’s cart'}
                </p>)}
            </details>
            {missing.some(r => r.reqType !== 'Coreq') && <p>Still needed: {missing.filter(r => r.reqType !== 'Coreq').map(r => r.courseId).join(', ')}</p>}
            {corequisites.length > 0 && <p>Take with {corequisites.map(r => r.courseId).join(', ')} this semester.</p>}
            <div className="course-actions">
                <button className="add-button" disabled={busy || isAdded || course.registered || course.seats <= 0}
                    onClick={() => addToCart(course)}>
                    {course.registered ? 'Registered' : isAdded ? 'Added to cart' : course.seats <= 0 ? 'Class full' : 'Add to cart'}
                </button>
                <button disabled={busy || taken} onClick={markCompleted}>
                    {taken ? 'Completed' : 'Mark as completed'}
                </button>
            </div>
        </div>
    );
}

export default CourseCard;
