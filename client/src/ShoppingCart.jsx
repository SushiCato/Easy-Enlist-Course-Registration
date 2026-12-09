import { coreqsNeeded } from './corequisites.js';

export default function ShoppingCart({ cart, remove, register, repair, busy }) {
    const incomplete = cart.some(item => coreqsNeeded(item.sections[0], cart).length > 0);
    return <section><h2>Shopping cart</h2>
        <p><strong>Total cart credits: {cart.reduce((total, item) => total + item.sections[0].credits, 0)}</strong></p>
        {!cart.length && <p>Your cart is empty.</p>}
        {cart.map(item => {
            const course = item.sections[0];
            const needed = coreqsNeeded(course, cart);
            const paired = course.missing.filter(r => r.reqType === 'Coreq' && !needed.includes(r));
            return <article className="course-card" key={item.id}>
                <h3>{course.code} — {course.name}</h3>
                {item.sections.map(c => <p key={c.id}>{c.semester} · {c.type} #{c.id} · {c.days} · {c.time}</p>)}
                {paired.length > 0 && <p>Corequisite satisfied by {paired.map(r => r.courseId).join(', ')} in your cart. Use Register entire cart to take them together.</p>}
                {needed.length > 0 && <p>{needed.map(r => r.courseId).join(', ')} still needed.{' '}
                    <button disabled={busy} onClick={() => repair(item)}>Choose corequisite section</button></p>}
                <button className="add-button" disabled={busy || needed.length > 0 || paired.length > 0} onClick={() => register(item)}>Register</button>{' '}
                <button disabled={busy} onClick={() => remove(item.id)}>Remove</button>
            </article>;
        })}
        {cart.length > 0 && <div className="cart-summary"><strong>{cart.length} course(s)</strong>
            <button className="register-button" disabled={busy || incomplete} onClick={() => register()}>Register entire cart</button></div>}
    </section>;
}
