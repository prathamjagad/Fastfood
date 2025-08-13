// menu.js
function addToCart(name, price, img) {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];  // Get cart from localStorage (if any)
    cart.push({ name, price, img });  // Add the item to the cart
    localStorage.setItem('cart', JSON.stringify(cart));  // Store the updated cart in localStorage
    alert(`${name} added to your cart!`);  // Confirmation message
}
