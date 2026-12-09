import { eligibleToAdd } from './corequisites.js';
import SearchResultsHidden from './SearchResultsHidden.jsx';
import SectionPicker from './SectionPicker.jsx';
import CourseCard from './CourseCard.jsx';
import { useState } from 'react';
import { overlaps, missingForCart } from './schedule.js';

/* Handles course searching & filtering based on user input */
function CourseSearch({ data, cart, addToCart, history, busy, genEdCategories }) {
    const [search, setSearch] = useState('');
    const [semester, setSemester] = useState('Spring 2027');
    const [mode, setMode] = useState('');
    const [session, setSession] = useState('');
    const [genEd, setGenEd] = useState('');
    const [subject, setSubject] = useState('');
    const [requiredOnly, setRequiredOnly] = useState(false);
    const [openOnly, setOpenOnly] = useState(true);


    const [hideTaken, setHideTaken] = useState(true);
    const [eligibleOnly, setEligibleOnly] = useState(true);
    const [hideConflicts, setHideConflicts] = useState(true);
    const { courses, completed, major } = data;
    const [hideRegistered, setHideRegistered] = useState(true);
    const [hideCartConflicts, setHideCartConflicts] = useState(false);
    const [picking, setPicking] = useState(null);
    const registered = courses.filter(c => c.registered);
    const cartSections = cart.flatMap(item => item.sections);
    const linked = new Map();
    for (const section of courses.filter(c => c.linkedTo)) {
        if (!linked.has(section.linkedTo)) linked.set(section.linkedTo, []);
        linked.get(section.linkedTo).push(section);
    }
    function startAdd(course) {
        if (!missingForCart(course, cart).length && linked.has(course.id)) setPicking(course);
        else addToCart(course);
    }
    const showRequired = Boolean(major) && requiredOnly;
    const terms = [...new Set(['Spring 2027', 'Fall 2027', ...courses.map(c => c.semester)])];

    const subjects = new Map(courses.map(course => [course.subject, course.subjectName]));
    const sortedSubjects = Array.from(subjects).sort((a, b) => a[1].localeCompare(b[1]));
    const query = search.trim().toLowerCase().replace(/\s+/g, '');
    const filteredCourses = [];
    const hidden = [];
    for (const course of courses) {
        if (course.linkedTo) continue;
        const reasons = [];
        const options = linked.get(course.id) || [];
        const matchesSearch = [course.code, course.name, course.description, course.classNumber, course.instructor, ...options.map(s => s.id)]
            .some(value => String(value ?? '').toLowerCase().replace(/\s+/g, '').includes(query));
        if (!matchesSearch) reasons.push('Does not match “' + search.trim() + '”.');
        if (course.semester !== semester) reasons.push('Offered in ' + course.semester + '.');
        const inSearch = reasons.length === 0;
        if (subject && course.subject !== subject) reasons.push('Subject: ' + course.subjectName + '.');
        if (genEd && course.genEd !== genEd) reasons.push('Does not satisfy ' + genEd + '.');
        if (session && course.session !== session) reasons.push('Session length: ' + course.session + '.');
        if (mode && course.mode !== mode) reasons.push('Instruction mode: ' + course.mode + '.');
        if (openOnly && course.seats <= 0) reasons.push('Section is full.');
        if (showRequired && !course.requirements.some(r => r.category === 'Core' || r.earned < r.electiveTarget))
            reasons.push('Does not count toward a core course or an open elective requirement in your programs.');
        if (hideTaken && completed.includes(course.courseId)) reasons.push('Already completed.');
        if (eligibleOnly && !eligibleToAdd(course, courses, cart)) {
            const missing = missingForCart(course, cart);
            const prereqs = missing.filter(r => r.reqType !== 'Coreq');
            if (prereqs.length) reasons.push('Missing prerequisite: ' + prereqs.map(r => r.courseId).join(', ') + '.');
            if (!prereqs.length) reasons.push('No eligible corequisite combination for ' + missing.map(r => r.courseId).join(', ') + '.');
        }
        if (hideRegistered && registered.some(s => s.courseId === course.courseId && s.semester === course.semester))
            reasons.push('Already registered for this course in ' + course.semester + '.');
        for (const [active, source, sections] of [[hideConflicts, 'schedule', registered], [hideCartConflicts, 'cart', cartSections]]) {
            if (!active) continue;
            for (const other of sections.filter(s => s.id !== course.id && overlaps(s, course))) {
                const times = other.meetings.filter(m => course.meetings.some(c =>
                    c.day === m.day && c.startTime < m.endTime && m.startTime < c.endTime));
                reasons.push('Conflicts with ' + other.code + ' #' + other.id + ' in your ' + source + ' (' +
                    times.map(m => m.day + ' ' + m.startTime + '–' + m.endTime).join(', ') + ').');
            }
        }
        if (reasons.length) hidden.push({ course, reasons, inSearch });
        else filteredCourses.push(course);
    }

    //Restores all search filters to default values
    function resetFilters() {
        setSearch('');
        setSubject(''); setMode(''); setSession(''); setGenEd('');
        setSemester('Spring 2027');
        setOpenOnly(true);
        setRequiredOnly(false);
        setHideTaken(true); setEligibleOnly(true); setHideConflicts(true); setHideRegistered(true); setHideCartConflicts(false);
    }

    return (
        <div className="course-search">
            <h2>Search for Courses</h2>
            <p>Find courses for the upcoming semester.</p>

            <div className="search-filters">
                <div className="filter-group">
                    <label htmlFor="semester">Semester</label>
                    <select
                        id="semester"
                        value={semester}
                        onChange={event => setSemester(event.target.value)}
                    >
                        {terms.map(term => <option key={term}>{term}</option>)}
                    </select>
                </div>

                <div className="filter-group">
                    <label htmlFor="subject">Subject</label>
                    <select
                        id="subject"
                        value={subject}
                        onChange={event => setSubject(event.target.value)}
                    >
                        <option value="">All Subjects</option>
                        {sortedSubjects.map(([code, name]) => (
                            <option key={code} value={code}>{name}</option>
                        ))}
                    </select>
                </div>

                
                <div className="search-query-fields">
                    <div className="filter-group">
                        <label htmlFor="search">Search Courses</label>
                        <input
                             id="search"
                             type="text"
                             placeholder="Course name, number, class #, or instructor"
                             value={search}
                             onChange={event => setSearch(event.target.value)}
                         />
                    </div>
                    <label className="filter-group">Gen ed
                        <select aria-label="Gen ed" value={genEd} onChange={e => setGenEd(e.target.value)}>
                            <option value="">Any</option>{genEdCategories.map(v => <option key={v}>{v}</option>)}
                        </select>
                    </label>
                </div>

                {[
                    ['Instruction mode', mode, setMode, [...new Set(courses.map(c => c.mode))].sort()],
                    ['Session length', session, setSession, [...new Set(courses.map(c => c.session))].sort()]
                ].map(([label, value, change, values]) => <label className="filter-group" key={label}>{label}
                    <select aria-label={label} value={value} onChange={e => change(e.target.value)}>
                        <option value="">Any</option>{values.map(v => <option key={v}>{v}</option>)}
                    </select></label>)}

                <label className="checkbox-group">
                    <input
                        type="checkbox"
                        checked={openOnly}
                        onChange={event => setOpenOnly(event.target.checked)}
                    />
                    Show open classes only
                </label>

                <label className="checkbox-group">
                    <input
                        type="checkbox"
                        checked={showRequired}
                        disabled={!major}
                        onChange={event => setRequiredOnly(event.target.checked)}
                    />
                    Show required classes only{!major && " (choose a major in My Account)"}
                </label>

                <label className="checkbox-group"><input type="checkbox" checked={hideTaken}
                    onChange={e => setHideTaken(e.target.checked)} />Hide completed courses</label>
                <label className="checkbox-group"><input type="checkbox" checked={eligibleOnly}
                    onChange={e => setEligibleOnly(e.target.checked)} />Prerequisites met only</label>
                <label className="checkbox-group"><input type="checkbox" checked={hideConflicts}
                    onChange={e => setHideConflicts(e.target.checked)} />Hide conflicts with my schedule</label>
                <label className="checkbox-group"><input type="checkbox" checked={hideRegistered}
                    onChange={e => setHideRegistered(e.target.checked)} />Hide registered courses</label>
                <label className="checkbox-group"><input type="checkbox" checked={hideCartConflicts}
                    onChange={e => setHideCartConflicts(e.target.checked)} />Hide conflicts with my cart</label>
                <button
                    className="reset-button"
                    onClick={resetFilters}
                >
                    Reset Filters
                </button>
            </div>

            {filteredCourses.length > 0 && <p>{filteredCourses.length} {filteredCourses.length === 1 ? 'section' : 'sections'} found</p>}
            <div className="course-results">
                {filteredCourses.map(course => (
                    <CourseCard
                        key={course.id}
                        course={course}
                        missing={missingForCart(course, cart)}
                        addToCart={startAdd}
                        isAdded={cart.some(item => item.sections.some(c => c.id === course.id))}
                        groupCount={new Set((linked.get(course.id) || []).map(s => s.type)).size}
                        taken={completed.includes(course.courseId)}
                        markCompleted={() => history(course.courseId, true)}
                        busy={busy}
                        showRequirements={showRequired}
                    />
                ))}
            </div>
            {filteredCourses.length === 0 && <p>No matching sessions found.</p>}

            <SearchResultsHidden hidden={hidden} />

            {picking && <SectionPicker lecture={picking} options={linked.get(picking.id)}
                registered={registered} cartSections={cartSections} cancel={() => setPicking(null)}
                confirm={selected => { addToCart(picking, selected); setPicking(null); }} />}
        </div>
    );
}

export default CourseSearch;
