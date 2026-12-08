
import { useState } from 'react';
import NavigationBar from './NavigationBar.jsx';
import CourseSearch from './CourseSearch.jsx';
import ShoppingCart from './ShoppingCart.jsx';
import './App.css';

function App() {

    // Store the currently selected page.
    const [currentPage, setCurrentPage] = useState('search');

    // Store courses added to the shopping cart.
    const [cart, setCart] = useState([]);

    // Add a course while preventing duplicate sections.
    function addToCart(course) {
        setCart(previousCart => {
            const alreadyAdded = previousCart.some(
                item => item.id === course.id
            );

            if (alreadyAdded) {
                return previousCart;
            }

            return [...previousCart, course];
        });
    }

    // Remove a selected course from the shopping cart.
    function removeFromCart(courseId) {
        setCart(previousCart =>
            previousCart.filter(course => course.id !== courseId)
        );
    }

    return (
        <div className="app">
            <NavigationBar
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                cartCount={cart.length}
            />

            <main className="main-content">

                {currentPage === 'search' && (
                    <CourseSearch
                        cart={cart}
                        addToCart={addToCart}
                    />
                )}

                {currentPage === 'cart' && (
                    <ShoppingCart
                        cart={cart}
                        removeFromCart={removeFromCart}
                        setCurrentPage={setCurrentPage}
                    />
                )}

            </main>
        </div>
    );
}

export default App;