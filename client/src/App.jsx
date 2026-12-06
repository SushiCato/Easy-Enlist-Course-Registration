import NavigationBar from './NavigationBar.jsx';
import CourseSearch from './CourseSearch.jsx';

import './App.css';

/* Main application that combines the nav. bar
and course search interface into single webpage. */
function App() {
    return (
        <div className="app">
            <NavigationBar />

            <main className="main-content">
                <h2>Search for Courses</h2>
                <p>Find courses for the upcoming semester.</p>
                <CourseSearch />
            </main>
        </div>
    );
}

export default App;
