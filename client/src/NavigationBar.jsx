/* Displays the main nav bar for Easy Enlist.
Provides nav options for the dashboard,
course search, shopping cart, & student schedule */


function NavigationBar({ currentPage, setCurrentPage, cartCount }) {
    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <h1>Easy Enlist</h1>
                <span>Course Registration</span>
            </div>

            <div className="navbar-links">

                <button disabled>Dashboard</button>

                <button
                    className={currentPage === 'search' ? 'active' : ''}
                    onClick={() => setCurrentPage('search')}
                >
                    Search Courses
                </button>

                <button
                    className={currentPage === 'cart' ? 'active' : ''}
                    onClick={() => setCurrentPage('cart')}
                >
                    Shopping Cart ({cartCount})
                </button>

                <button disabled>My Schedule</button>

            </div>

            <div className="navbar-profile">
                Student Account
            </div>
        </nav>
    );
}

export default NavigationBar;
