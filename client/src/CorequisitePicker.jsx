import { useEffect, useRef, useState } from 'react';
import { nextChoice, choose, optionIssues, canFinish } from './corequisites.js';

export default function CorequisitePicker({ initial, courses, cart, repair, cancel, confirm }) {
    const dialog = useRef(null);
    const [steps, setSteps] = useState([[initial]]);
    const [selectedId, setSelectedId] = useState('');
    const plan = steps[steps.length - 1];
    const next = nextChoice(courses, cart, plan);
    const root = initial.sections[0];

    useEffect(() => {
        const element = dialog.current;
        element.showModal();
        return () => element.close();
    }, []);

    const options = (next?.options || []).map(section => {
        const issues = optionIssues(section, courses, cart, plan);
        const extended = choose(plan, next, section);
        if (!issues.length && !canFinish(courses, cart, extended)) issues.push('No compatible combination of required sections');
        return { section, issues, extended };
    });
    const selected = options.find(o => o.section.id === selectedId && !o.issues.length);
    const more = selected && nextChoice(courses, cart, selected.extended);
    return <dialog ref={dialog} className="section-picker" aria-labelledby="coreq-title" onCancel={cancel}>
        <div className="picker-top"><h2 id="coreq-title">Choose a corequisite for {root.code}</h2>
            <button aria-label="Close corequisite picker" onClick={cancel}>×</button></div>
        <p>{root.semester} · {root.name} · #{root.id}</p>
        {plan.flatMap(i => i.sections).slice(1).map(s => <p key={s.id}>Selected: {s.code} · {s.type} #{s.id}</p>)}
        {next && <fieldset><legend>{next.type ? 'Choose a ' + next.type.toLowerCase() + ' for ' + next.owner.code :
            'Take ' + next.courseId + ' alongside ' + next.owner.code}</legend>
            {options.map(({ section: s, issues }) => <label key={s.id} className="picker-option">
                <input type="radio" name="corequisite-option" disabled={!!issues.length} checked={selectedId === s.id}
                    onChange={() => setSelectedId(s.id)} />
                <span><strong>{s.code} — {s.name} · #{s.id}</strong>
                    {s.meetings.map(m => <small key={m.day + m.startTime}>{m.day} {m.startTime}–{m.endTime} · {s.location}</small>)}
                    {!s.meetings.length && <small>No fixed meeting time</small>}
                </span>
                <span className={'picker-status ' + (issues.length ? 'status-closed' : 'status-open')}>{issues.join(' · ') || 'Fits your schedule'}</span>
            </label>)}
            {!options.some(o => !o.issues.length) && <p>No eligible section fits this combination in {root.semester}.</p>}
        </fieldset>}
        <div className="picker-actions"><button onClick={cancel}>Cancel</button>
            {steps.length > 1 && <button onClick={() => { setSteps(steps.slice(0, -1)); setSelectedId(''); }}>Back</button>}
            <button className="add-button" disabled={!selected} onClick={() => {
                if (more) { setSteps([...steps, selected.extended]); setSelectedId(''); }
                else confirm(selected.extended);
            }}>{more ? 'Next section' : repair ? 'Add replacement to cart' : 'Add courses to cart'}</button>
        </div>
    </dialog>;
}
