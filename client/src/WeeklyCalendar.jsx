const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const minutes = time => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

export default function WeeklyCalendar({ sections }) {
    const meetings = sections.flatMap(c => c.meetings.map(m => ({ ...m, course: c })));
    const days = weekdays.filter((day, index) => index < 5 || meetings.some(m => m.day === day));
    const first = Math.floor(Math.min(480, ...meetings.map(m => minutes(m.startTime))) / 60);
    const last = Math.ceil(Math.max(1080, ...meetings.map(m => minutes(m.endTime))) / 60);
    const hours = Array.from({ length: last - first }, (_, i) => first + i);
    return <section aria-label="Weekly calendar"><h3>Weekly calendar</h3>
        <div className="week-scroll" tabIndex={0} aria-label="Weekly schedule by day and time">
            <div className="week-grid" style={{ gridTemplateColumns: '64px repeat(' + days.length + ', minmax(105px, 1fr))' }}>
                <div><strong>Time</strong>{hours.map(h => <div key={h} className="week-hour">{h % 12 || 12} {h < 12 ? 'AM' : 'PM'}</div>)}</div>
                {days.map(day => <div key={day}><strong>{day}</strong>
                    <div className="week-day" style={{ height: hours.length * 64 }}>
                        {meetings.filter(m => m.day === day).map(m =>
                            <div className="week-event" key={m.course.id + m.startTime}
                                style={{ top: (minutes(m.startTime) / 60 - first) * 64,
                                    height: (minutes(m.endTime) - minutes(m.startTime)) * 64 / 60 }}
                                title={m.course.name + ' · ' + m.course.location}>
                                <b>{m.course.code}</b><small>{m.course.type} · {m.startTime}–{m.endTime}</small>
                            </div>)}
                    </div></div>)}
            </div>
        </div>
        {sections.filter(c => !c.meetings.length).map(c => <p key={c.id}>No fixed meeting time · {c.code} · #{c.id}</p>)}
    </section>;
}
