/* Displays the main nav bar for Easy Enlist.
Provides nav options for the dashboard,
course search, shopping cart, & student schedule */

function NavigationBar() {
    return (
        <nav className="navbar"> 
            <div className="navbar-brand">
                <h1>Easy Enlist</h1>
                <span>Course Registration</span>
            </div>

            <div className="navbar-links">
                <button>Dashboard</button>
                <button>Search Courses</button>
                <button>Shopping Cart</button>
                <button>My Schedule</button>
            </div>

            <div className="navbar-profile">
                Student Account
            </div>
        </nav>
    );
}

export default NavigationBar;
