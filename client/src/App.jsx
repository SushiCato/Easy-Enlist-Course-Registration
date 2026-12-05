import NavigationBar from './NavigationBar.jsx';
import './App.css';

function App() {
    return (
        <div className="app">
            <NavigationBar />

            <main className="main-content">
                <h2>Search for Courses</h2>
                <p>Find courses for the upcoming semester.</p>
            </main>
        </div>
    );
}

export default App;
