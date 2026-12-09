export default function SearchResultsHidden({ hidden }) {
    function list(rows) {
        return <ul>{rows.map(({ course, reasons }) => <li key={course.id}>
            <strong>{course.code} — {course.name} · #{course.id}</strong>
            <ul>{reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
        </li>)}</ul>;
    }
    const nearby = hidden.filter(row => row.inSearch);
    const outside = hidden.filter(row => !row.inSearch);
    return <details className="hidden-results"><summary>Show hidden courses ({hidden.length})</summary>
        {hidden.length === 0 && <p>No hidden courses.</p>}
        {list(nearby)}
        {outside.length > 0 && <details><summary>Other semesters or search terms ({outside.length})</summary>{list(outside)}</details>}
    </details>;
}
