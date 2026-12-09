import { useEffect, useRef, useState } from 'react';
import { overlaps } from './schedule.js';

function clock(time) {
    const [hour, minute] = time.split(':').map(Number);
    return (hour % 12 || 12) + ':' + String(minute).padStart(2, '0') + (hour < 12 ? ' AM' : ' PM');
}

export default function SectionPicker({ lecture, options, registered, cartSections, cancel, confirm }) {
    const dialog = useRef(null);
    const [choices, setChoices] = useState({});
    const types = [...new Set(options.map(s => s.type))];
    useEffect(() => {
        const element = dialog.current;
        element.showModal();
        return () => element.close();
    }, []);

    function issues(section) {
        const labels = [];
        if (section.seats <= 0) labels.push('Full');
        if (registered.some(s => overlaps(s, section))) labels.push('Conflicts with your schedule');
        if (cartSections.some(s => overlaps(s, section))) labels.push('Conflicts with your cart');
        if (overlaps(lecture, section)) labels.push('Conflicts with the lecture');
        if (Object.values(choices).some(s => s.type !== section.type && overlaps(s, section))) {
            labels.push('Conflicts with your selected section');
        }
        return labels;
    }
    const ready = types.every(type => choices[type] && !issues(choices[type]).length);

    return <dialog ref={dialog} className="section-picker" aria-labelledby="picker-heading" onCancel={cancel}>
        <div className="picker-top"><span aria-hidden="true">▦</span>
            <button aria-label="Close section picker" onClick={cancel}>×</button></div>
        <h2 id="picker-heading">Select required sections for {lecture.code}</h2>
        <p>Choose one time for each required section of lecture #{lecture.id}.</p>
        {types.map((type, group) => <fieldset key={type}>
            <legend>Required section {group + 1} · {type}</legend>
            {options.filter(option => option.type === type).map((section, index) => {
                const conflicts = issues(section);
                return <label key={section.id} className="picker-option">
                    <input type="radio" name={'linked-' + type} disabled={conflicts.length > 0}
                        checked={choices[type]?.id === section.id}
                        onChange={() => setChoices(previous => ({ ...previous, [type]: section }))} />
                    <span><strong>{type} {String(index + 1).padStart(2, '0')} · #{section.id}</strong>
                        {section.meetings.map(m => <small key={m.day + m.startTime}>
                            {m.day} {clock(m.startTime)}–{clock(m.endTime)} · {section.location}
                        </small>)}
                        {!section.meetings.length && <small>No scheduled meeting · {section.location}</small>}
                    </span>
                    <span className={'picker-status ' + (conflicts.length ? 'status-closed' : 'status-open')}>
                        {conflicts.length ? conflicts.join(' · ') : 'Fits your schedule'}
                    </span>
                </label>;
            })}
            {choices[type] && <button className="clear-choice" onClick={() => setChoices(previous => {
                const updated = { ...previous }; delete updated[type]; return updated;
            })}>Clear {type.toLowerCase()} choice</button>}
        </fieldset>)}
        <div className="picker-actions"><button onClick={cancel}>Cancel</button>
            <button className="add-button" disabled={!ready} onClick={() => confirm(types.map(type => choices[type]))}>Add to cart</button></div>
    </dialog>;
}
