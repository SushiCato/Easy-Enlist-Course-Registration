
// Displays course sections selected by the student.
function ShoppingCart({ cart, removeFromCart, setCurrentPage }) {

    return (
        <div className="shopping-cart">

            <h2>Shopping Cart</h2>
            <p>Review your selected courses before registration.</p>

            {cart.length === 0 ? (
                <div className="empty-cart">
                    <h3>Your shopping cart is empty.</h3>
                    <p>Add courses to begin registration.</p>

                    <button
                        className="add-button"
                        onClick={() => setCurrentPage('search')}
                    >
                        Search Courses
                    </button>
                </div>
            ) : (
                <>
                    <p>{cart.length} selected section(s)</p>

                    {cart.map(course => (
                        <div className="cart-item" key={course.id}>
                            <div>
                                <h3>{course.code} - {course.name}</h3>
                                <p>Class #{course.classNumber}</p>
                                <p>{course.instructor}</p>
                                <p>{course.days} | {course.time}</p>
                                <p>{course.credits} Credits</p>
                            </div>

                            <button
                                className="remove-button"
                                onClick={() => removeFromCart(course.id)}
                            >
                                Remove
                            </button>
                        </div>
                    ))}

                    <div className="cart-summary">
                        <h3>{cart.length} selected section(s)</h3>

                        <button className="register-button" disabled>
                            Register for Classes
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}

export default ShoppingCart;
