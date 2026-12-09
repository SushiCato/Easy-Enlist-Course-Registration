import { useEffect, useRef, useState } from 'react';
import { Account, Login } from './Account.jsx';
import CourseSearch from './CourseSearch.jsx';
import ShoppingCart from './ShoppingCart.jsx';
import NavigationBar from './NavigationBar.jsx';
import './App.css';
import CorequisitePicker from './CorequisitePicker.jsx';
import { coreqsNeeded } from './corequisites.js';
import Degree from './Degree.jsx';
import WeeklyCalendar from './WeeklyCalendar.jsx';
import { overlaps, missingForCart } from './schedule.js';

async function request(path, method = 'GET', body, token = sessionStorage.getItem('enlistToken')) {
    const response = await fetch('/api/' + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    const result = await response.json();
    if (!response.ok) throw Object.assign(new Error(result.message || 'Request failed.'), { status: response.status, failures: result.details?.failures });
    return result;
}

function Schedule({ courses, drop, busy }) {
    const terms = [...new Set(courses.map(c => c.semester))];
    const [term, setTerm] = useState(terms[0] || '');
    const sections = courses.filter(c => c.registered && c.semester === term);
    return <section><h2>My schedule</h2>
        <label className="filter-group">Semester<select aria-label="Semester" value={term} onChange={e => setTerm(e.target.value)}>
            {terms.map(t => <option key={t}>{t}</option>)}</select></label>
        <p><strong>Registered credits for {term}: {sections.reduce((total, s) => total + (s.linkedTo ? 0 : s.credits), 0)}</strong></p>
        {!sections.length && <p>No registered sections for this semester.</p>}
        {sections.map(c => <article className="course-card" key={c.id}><h3>{c.code} — {c.name}</h3>
            <p>{c.type} · #{c.id} · {c.location}</p>
            {c.meetings.length ? c.meetings.map(m => <p key={m.day + m.startTime}>{m.day} {m.startTime}–{m.endTime}</p>) : <p>No scheduled meeting time.</p>}
            {!c.linkedTo && <button className="remove-button" disabled={busy} onClick={() => drop(c)}>Drop course</button>}
        </article>)}
        <WeeklyCalendar sections={sections} />
    </section>;
}

export default function App() {
    const [data, setData] = useState(null);
    const [catalog, setCatalog] = useState(null);
    const [page, setPage] = useState('search');
    const [storedCart, setCart] = useState([]);
    const [picker, setPicker] = useState(null);
    const latest = new Map(data?.courses.map(c => [c.id, c]));
    const cart = storedCart.map(item => ({ ...item, sections: item.sections.map(s => latest.get(s.id) || s) }));
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const locked = useRef(false);

    function clearAccount() {
        sessionStorage.removeItem('enlistToken');
        setData(null); setPicker(null); setCart([]); setPage('search');
    }

    async function run(action) {
        if (locked.current) return;
        locked.current = true; setBusy(true); setMessage('');
        try { await action(); }
        catch (err) {
            if (err.status === 401) clearAccount();
            setMessage(err.failures?.length ? <><strong>{err.message}</strong><ul>{err.failures.map(f => <li key={f}>{f}</li>)}</ul></> : err.message);
        } finally { locked.current = false; setBusy(false); }
    }

    async function refresh() { setData(await request('courses')); }
    useEffect(() => {
        run(async () => {
            setCatalog(await request('catalog'));
            if (sessionStorage.getItem('enlistToken')) await refresh();
        });
    }, []);

    function enter(path, body) {
        run(async () => {
            const { token } = await request(path, 'POST', body);
            sessionStorage.setItem('enlistToken', token);
            await refresh();
        });
    }

    function history(courseId, add) {
        run(async () => {
            await request('history/' + encodeURIComponent(courseId), add ? 'PUT' : 'DELETE');
            await refresh();
            setMessage(courseId + (add ? ' marked as completed.' : ' removed from your history.'));
        });
    }

    function addToCart(course, linked = []) {
        const missing = missingForCart(course, cart);
        const prerequisites = missing.filter(r => r.reqType !== 'Coreq');
        if (prerequisites.length) {
            setMessage('Cannot add ' + course.code + '. Still needed: ' + prerequisites.map(r => r.courseId).join(', ') + '.');
            return;
        }
        const additions = [course, ...linked];
        const existing = cart.flatMap(item => item.sections);
        for (const section of additions) {
            const duplicate = existing.find(c => c.semester === section.semester && c.courseId === section.courseId && c.type === section.type);
            if (duplicate) { setMessage(duplicate.code + ' is already in your cart.'); return; }
            const conflict = existing.find(c => overlaps(c, section));
            if (conflict) { setMessage('Cannot add ' + section.code + '. It overlaps with ' + conflict.name + ' (' + conflict.code + ') already in your cart.'); return; }
        }
        if (additions.some((s, i) => additions.slice(i + 1).some(other => overlaps(s, other)))) {
            setMessage('Two selected sections overlap. Choose another time.'); return;
        }
        const initial = { id: course.id, sections: additions };
        if (coreqsNeeded(course, cart).length) { setPicker({ initial, repair: false }); return; }
        setCart([...cart, initial]);
        const shared = course.missing.filter(r => r.reqType === 'Coreq').map(r => r.courseId);
        setMessage(course.code + ' added to cart.' + (shared.length ? ' Corequisite satisfied by ' + shared.join(', ') + ' in your cart.' : ''));
    }

    function register(item) {
        const items = item ? [item] : cart;
        const requests = items.map(i => ({ classNbr: i.id, linkedClassNbrs: i.sections.slice(1).map(s => s.id) }));
        run(async () => {
            const result = item ? await request('registrations', 'POST', requests[0]) :
                await request('registrations/cart', 'POST', { items: requests });
            setCart(previous => previous.filter(i => !items.some(done => done.id === i.id)));
            await refresh(); setMessage(result.message);
        });
    }
    function drop(course) {
        run(async () => {
            const path = 'registrations/' + encodeURIComponent(course.id);
            const { sections } = await request(path + '/drop-preview');
            const partners = sections.some(s => s.courseId !== course.courseId);
            const lines = sections.map(s => {
                const info = latest.get(s.classNbr);
                return (info ? info.code + ' — ' + info.name : s.courseId) + ' (' + s.sectionType + ' #' + s.classNbr + ')';
            });
            const warning = partners ? 'This will also drop the course(s) tied to it by a corequisite.\n' : '';
            if (!window.confirm('Drop ' + course.code + ' from ' + course.semester + '?\n' + warning + '\n' + lines.join('\n'))) return;
            const result = await request(path, 'DELETE', { confirmedSections: sections.map(s => s.classNbr) });
            await refresh(); setMessage(result.message);
        });
    }
    const navigate = next => { setPage(next); setMessage(''); };
    return <>
        {data && <NavigationBar page={page} navigate={navigate} cartCount={cart.length}
            logout={() => run(async () => { await request('logout', 'POST'); clearAccount(); })} />}
        <main className="main-content">
            {message && <div className="notice" role="status">{message}</div>}
            {!catalog && <p>{message ? 'Reload after starting the backend.' : 'Loading course catalog…'}</p>}
            {catalog && !data && <Login {...{ catalog, enter, busy }} />}
            {data && page === 'search' && <CourseSearch {...{ data, cart, addToCart, history, busy }} genEdCategories={catalog.genEdCategories} />}
            {data && page === 'degree' && <Degree data={data} catalog={catalog} openAccount={() => navigate('account')} />}
            {data && page === 'account' && <Account {...{ data, catalog, history, busy }} save={(major, minor) => run(async () => {
                await request('account/programs', 'PUT', { major, minor }); await refresh(); setMessage('Programs saved.');
            })} />}
            {data && page === 'cart' && <ShoppingCart {...{ cart, register, busy }} repair={initial => setPicker({ initial, repair: true })} remove={id => setCart(cart.filter(i => i.id !== id))} />}
            {data && page === 'schedule' && <Schedule courses={data.courses} drop={drop} busy={busy} />}
            {picker && <CorequisitePicker initial={picker.initial} courses={data.courses}
                cart={cart.filter(i => i.id !== picker.initial.id)} repair={picker.repair} cancel={() => setPicker(null)}
                confirm={plan => {
                    const additions = picker.repair ? plan.slice(1) : plan;
                    setCart([...cart, ...additions]);
                    setMessage('Added to cart: ' + additions.map(i => i.sections[0].code).join(', ') + '.');
                    setPicker(null);
                }} />}
        </main>
    </>;
}
