import { useState } from 'react';

function Programs({ catalog, major, minor, setMajor, setMinor }) {
    return <div className="programs">
        {['Major', 'Minor'].map(type => (
            <label className="filter-group" key={type}>{type}
                <select aria-label={type} value={type === 'Major' ? major : minor}
                    onChange={event => (type === 'Major' ? setMajor : setMinor)(event.target.value)}>
                    <option value="">{type === 'Major' ? 'Undecided' : 'No minor'}</option>
                    {catalog.programs.filter(p => p.programType === type).map(p =>
                        <option key={p.programId} value={p.programId}>{p.programName}</option>)}
                </select>
            </label>
        ))}
    </div>;
}

export function Login({ catalog, enter, busy }) {
    const [creating, setCreating] = useState(false);
    const [studentId, setId] = useState('');
    const [password, setPassword] = useState('');
    const [major, setMajor] = useState('');
    const [minor, setMinor] = useState('');
    const [completed, setCompleted] = useState([]);
    const [query, setQuery] = useState('');
    return <section className="account-panel">
        <h1>Easy Enlist</h1><h2>{creating ? 'Create an account' : 'Student login'}</h2>
        <form onSubmit={e => {
            e.preventDefault();
            enter(creating ? 'signup' : 'login', { studentId, password, major, minor, completed });
        }}>
            <label className="filter-group">Student ID<input required autoComplete="username" value={studentId}
                onChange={e => setId(e.target.value)} /></label>
            <label className="filter-group">Password<input required type="password" minLength={creating ? 8 : 1}
                maxLength={128} autoComplete={creating ? 'new-password' : 'current-password'} value={password}
                onChange={e => setPassword(e.target.value)} /></label>
            {creating && <>
                <p>Use at least 8 characters for your password.</p>
                <Programs {...{ catalog, major, minor, setMajor, setMinor }} />
                <fieldset><legend>Courses already completed (optional)</legend>
                    <p>Select your past courses to unlock eligible classes. You can update this later.</p>
                    <label className="filter-group">Find a past course<input value={query} onChange={e => setQuery(e.target.value)} /></label>
                    <div className="history-list">{catalog.courses.filter(c =>
                        (c.courseId + c.title).toLowerCase().replaceAll(' ', '').includes(query.toLowerCase().replaceAll(' ', ''))
                    ).map(c => <label key={c.courseId}><input type="checkbox" checked={completed.includes(c.courseId)}
                        onChange={e => setCompleted(e.target.checked ? [...completed, c.courseId] : completed.filter(id => id !== c.courseId))} />
                        {c.courseId} — {c.title}</label>)}</div>
                    <small>{completed.length} selected</small>
                </fieldset>
            </>}
            <button className="add-button" disabled={busy}>{creating ? 'Create account' : 'Log in'}</button>
            <button type="button" disabled={busy} onClick={() => setCreating(!creating)}>
                {creating ? 'Back to login' : 'Create a student account'}</button>
        </form>
    </section>;
}

export function Account({ data, catalog, save, history, busy }) {
    const [major, setMajor] = useState(data.major);
    const [minor, setMinor] = useState(data.minor);
    const [courseId, setCourseId] = useState('');
    const taken = catalog.courses.filter(c => data.completed.includes(c.courseId));
    return <section className="account-panel"><h2>Student account · {data.studentId}</h2>
        <Programs {...{ catalog, major, minor, setMajor, setMinor }} />
        <button className="add-button" disabled={busy} onClick={() => save(major, minor)}>Save programs</button>
        <h3>Completed courses</h3>
        <label className="filter-group">Add a past course<select aria-label="Add a past course" value={courseId} onChange={e => setCourseId(e.target.value)}>
            <option value="">Choose a course</option>
            {catalog.courses.filter(c => !data.completed.includes(c.courseId)).map(c =>
                <option key={c.courseId} value={c.courseId}>{c.courseId} — {c.title}</option>)}
        </select></label>
        <button disabled={busy || !courseId} onClick={() => { history(courseId, true); setCourseId(''); }}>Mark as completed</button>
        {!taken.length && <p>No completed courses yet.</p>}
        <ul>{taken.map(c => <li key={c.courseId}>{c.courseId} — {c.title}{' '}
            <button disabled={busy} onClick={() => history(c.courseId, false)}>Remove from history</button></li>)}</ul>
    </section>;
}
