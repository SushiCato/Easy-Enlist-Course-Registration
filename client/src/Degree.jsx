function CourseList({ ids, titles, completed, registered, elective }) {
    return <ul className="degree-list">{ids.map(id => {
        const done = completed.has(id);
        const status = done ? (elective ? 'Completed' : 'Met')
            : registered.has(id) ? 'Registered · not yet completed'
            : elective ? 'Not taken' : 'Still needed';
        return <li key={id}>
            <span><strong>{id}</strong>{titles.has(id) && ' — ' + titles.get(id)}</span>
            <span className={done ? 'status-open' : 'degree-pending'}>{status}</span>
        </li>;
    })}</ul>;
}

function Program({ program, completed, ...lists }) {
    const ids = category => [...new Set(program.requirements.filter(r => r.category === category)
        .map(r => r.courseId))].sort();
    const core = ids('Core');
    const electives = ids('Elective');
    const coreDone = core.filter(id => completed.has(id)).length;
    const electiveDone = electives.filter(id => completed.has(id)).length;
    const stillNeeded = Math.max(0, program.electiveTarget - electiveDone);
    return <section className="course-card degree-program" aria-labelledby={'degree-' + program.id}>
        <h3 id={'degree-' + program.id}>{program.name} {program.type}</h3>
        {coreDone === core.length && !stillNeeded && <p className="status-open">All program requirements met</p>}
        <h4>Core courses · {coreDone} of {core.length} met</h4>
        <CourseList ids={core} completed={completed} {...lists} />
        <h4>Electives · {stillNeeded ? stillNeeded + ' still needed' : 'Requirement met'}</h4>
        <p>Complete {program.electiveTarget} from the list below. You have completed {electiveDone}.</p>
        <CourseList ids={electives} completed={completed} {...lists} elective />
    </section>;
}

function GeneralEducation({ catalog, completed }) {
    return <section className="course-card degree-program" aria-labelledby="gen-ed-heading">
        <h3 id="gen-ed-heading">General education</h3>
        <p>Complete one course in each category.</p>
        {catalog.genEdCategories.map(category => {
            const options = catalog.courses.filter(c => c.genEd === category);
            const earned = options.filter(c => completed.has(c.courseId));
            return <div className="gen-ed-row" key={category}>
                <h4>{category} · {earned.length ? 'Met' : 'Still needed'}</h4>
                {earned.length ? <p>Completed: {earned.map(c => c.courseId + ' — ' + c.title).join(', ')}</p>
                    : <details><summary>View qualifying courses ({options.length})</summary>
                        <ul>{options.map(c => <li key={c.courseId}>{c.courseId} — {c.title}</li>)}</ul>
                    </details>}
            </div>;
        })}
    </section>;
}

export default function Degree({ data, catalog, openAccount }) {
    const titles = new Map(catalog.courses.map(c => [c.courseId, c.title]));
    const completed = new Set(data.completed);
    const credits = catalog.courses.reduce((total, c) => total + (completed.has(c.courseId) ? c.credits || 0 : 0), 0);
    const registered = new Set(data.courses.filter(c => c.registered).map(c => c.courseId));
    const programs = [...data.degreePrograms].sort((a, b) => a.type.localeCompare(b.type));
    return <section className="degree-page">
        <h2>My Degree</h2>
        <p><strong>{credits} of {catalog.graduationCredits} graduation credits earned</strong></p>
        {!data.major && <p>Your major is undecided. Choose a major in My Account to see its requirements.</p>}
        <button className="reset-button" onClick={openAccount}>Edit programs or course history</button>
        <GeneralEducation catalog={catalog} completed={completed} />
        {programs.map(program => <Program key={program.id} {...{ program, completed, registered, titles }} />)}
    </section>;
}
