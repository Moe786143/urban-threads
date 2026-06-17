// Cart logic: stored in localStorage, persists across pages and refreshes

const CART_KEY = 'urbanThreadsCart';

// Get the current cart array
export function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

// Save the cart array
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Add a product to the cart (or increase quantity if already there)
export function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      imageURL: product.imageURL,
      quantity: 1
    });
  }

  saveCart(cart);
  return cart;
}

// Remove a product entirely
export function removeFromCart(productId) {
  let cart = getCart();
  cart = cart.filter(item => item.id !== productId);
  saveCart(cart);
  return cart;
}

// Change quantity (delta = +1 or -1). Removes item if quantity hits 0.
export function changeQuantity(productId, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      cart = cart.filter(i => i.id !== productId);
    }
  }
  saveCart(cart);
  return cart;
}

// Calculate total price
export function getCartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// Clear the entire cart
export function clearCart() {
  localStorage.removeItem(CART_KEY);
}