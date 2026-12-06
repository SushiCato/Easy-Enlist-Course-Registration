/* 

Note to self of what these fuctions do:

useState() - Stores what the user types in the search bar
filter() - Finds courses that match the search query
map() - Displays the matching courses in a card format
toLowerCase() - Makes the search case-insensitive
includes() - Checks if the course code or name contains the search query

 */

import CourseCard from './CourseCard.jsx';
import { useState } from 'react';

/* Handles course searching & filtering based on user input */
function CourseSearch() {
    const [search, setSearch] = useState('');
    const [semester, setSemester] = useState('Spring 2027');
    const [subject, setSubject] = useState('');
    const [openOnly, setOpenOnly] = useState(false);

/* Course data used to test the frontend independently.
Will be replaced with data from backend API */
const courses = [
    {
        id: 1,
        code: 'ICSI 201',
        name: 'Introduction to Computer Science',
        subject: 'ICSI',
        semester: 'Spring 2027',
        credits: 4,
        classNumber: '1001',
        instructor: 'Dr. Alice Chen',
        days: 'Monday, Wednesday',
        time: '10:25 AM - 11:45 AM',
        location: 'LC 7',
        type: 'Lecture',
        seats: 60
    },
    {
        id: 2,
        code: 'ICSI 213',
        name: 'Data Structures',
        subject: 'ICSI',
        semester: 'Spring 2027',
        credits: 4,
        classNumber: '1020',
        instructor: 'Dr. Carmen Lopez',
        days: 'Monday, Wednesday',
        time: '1:30 PM - 2:50 PM',
        location: 'LC 5',
        type: 'Lecture',
        seats: 44
    },
    {
        id: 3,
        code: 'MATH 220',
        name: 'Linear Algebra',
        subject: 'MATH',
        semester: 'Spring 2027',
        credits: 3,
        classNumber: '2020',
        instructor: 'Dr. Brian Patel',
        days: 'Tuesday, Thursday',
        time: '9:00 AM - 10:20 AM',
        location: 'ES 140',
        type: 'Lecture',
        seats: 40
    },
    {
        id: 4,
        code: 'ICSI 424',
        name: 'Computer Security',
        subject: 'ICSI',
        semester: 'Spring 2027',
        credits: 3,
        classNumber: '1090',
        instructor: 'Dr. David Kim',
        days: 'Tuesday, Thursday',
        time: '4:30 PM - 5:50 PM',
        location: 'LC 23',
        type: 'Lecture',
        seats: 0
    }
];

    /* Filters course catalog based on search criteria. 
    Course must satisfy all active filters to display in the results */
    const filteredCourses = courses.filter(course => {
        const query = search.trim().toLowerCase();

        //Checks whether course code or name matches query.
        const matchesSearch =
            course.code.toLowerCase().includes(query) ||
            course.name.toLowerCase().includes(query);

        //Checks whether course belongs to selected subject (if any)
        const matchesSubject =
            subject === '' || course.subject === subject;

        //Checks whether course is offered in selected semester
        const matchesSemester =
            course.semester === semester;

        //Excludes full courses when avaliability filter is active
        const matchesAvailability =
            !openOnly || course.seats > 0;

        //Return courses that satisfy every search condition
        return matchesSearch &&
               matchesSubject &&
               matchesSemester &&
               matchesAvailability;
    });

    //Restores all search filters to default values
    function resetFilters() {
        setSearch('');
        setSubject('');
        setSemester('Spring 2027');
        setOpenOnly(false);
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
                        <option>Spring 2027</option>
                        <option>Fall 2027</option>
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
                        <option value="ICSI">Computer Science</option>
                        <option value="MATH">Mathematics</option>
                    </select>
                </div>

                <div className="filter-group">
                    <label htmlFor="search">Course Name or Number</label>
                    <input
                        id="search"
                        type="text"
                        placeholder="e.g. MATH 220"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />
                </div>

                <label className="checkbox-group">
                    <input
                        type="checkbox"
                        checked={openOnly}
                        onChange={event => setOpenOnly(event.target.checked)}
                    />
                    Show open classes only
                </label>

                <button
                    className="reset-button"
                    onClick={resetFilters}
                >
                    Reset Filters
                </button>
            </div>

            <p>{filteredCourses.length} courses found</p>

            
            <div className="course-results">
                {filteredCourses.map(course => (
                    <CourseCard
                        key={course.id}
                        course={course}
                    />
                ))}

                {filteredCourses.length === 0 && (
                    <p>No matching courses found.</p>
                )}
            </div>
        </div>
    );
}

export default CourseSearch;