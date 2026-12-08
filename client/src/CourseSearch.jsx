/* 

Note to self of what these fuctions do:

useState() - Stores what the user types in the search bar
filter() - Finds courses that match the search query
map() - Displays the matching courses in a card format
toLowerCase() - Makes the search case-insensitive
includes() - Checks if the course code or name contains the search query

 */

import CourseCard from './CourseCard.jsx';
import { useState, useEffect } from 'react';

/* Handles course searching & filtering based on user input */
function CourseSearch({ cart, addToCart }) {
    const [search, setSearch] = useState('');
    const [semester, setSemester] = useState('Spring 2027');
    const [subject, setSubject] = useState('');
    const [openOnly, setOpenOnly] = useState(false);


// Store course records retrieved from the backend.
const [courses, setCourses] = useState([]);

// Track loading and error states.
const [loading, setLoading] = useState(true);
const [error, setError] = useState('');


// Retrieve course information when the component loads.
useEffect(() => {
    async function fetchCourses() {
        try {
            const response = await fetch('/api/courses');

            if (!response.ok) {
                throw new Error('Failed to retrieve courses.');
            }

            const data = await response.json();

            if (!Array.isArray(data)) {
                throw new Error('Invalid course data received.');
            }

            setCourses(data);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    }

    fetchCourses();
}, []);


    /* Filters course catalog based on search criteria. 
    Course must satisfy all active filters to display in the results */
    const filteredCourses = courses.filter(course => {
        const query = search.trim().toLowerCase();

        
    // Match course codes, titles, class numbers, and instructors.
    // Ignore capitalization and spaces in the search query.
    const normalizedQuery = query.replace(/\s+/g, '');

    const matchesSearch = [
        course.code,
        course.name,
        course.classNumber,
        course.instructor
    ].some(value =>
        String(value ?? '')
            .toLowerCase()
            .replace(/\s+/g, '')
            .includes(normalizedQuery)
);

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
                    <label htmlFor="search">Search Courses</label>
                    <input
                         id="search"
                         type="text"
                         placeholder="Course name, number, class #, or instructor"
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

            
{/* Display the current status of the course search. */}
{loading && (
    <p>Loading courses...</p>
)}

{error && (
    <p className="error-message">{error}</p>
)}

{!loading && !error && (
    <>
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
    </>
)}
            <div className="course-results">
                {filteredCourses.map(course => (
                    
                    <CourseCard
                        key={course.id}
                        course={course}
                        addToCart={addToCart}
                        isAdded={cart.some(item => item.id === course.id)}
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