export default function NavigationBar({ page, navigate, cartCount, logout }) {
    const pages = { search: 'Search Courses', cart: 'Shopping Cart (' + cartCount + ')', schedule: 'My Schedule', degree: 'My Degree', account: 'My Account' };
    return <nav className="navbar">
        <div className="navbar-brand"><h1>Easy Enlist</h1><span>Course Registration</span></div>
        <div className="navbar-links">{Object.entries(pages).map(([id, label]) =>
            <button key={id} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)}>{label}</button>)}
            <button onClick={logout}>Log out</button>
        </div>
    </nav>;
}
