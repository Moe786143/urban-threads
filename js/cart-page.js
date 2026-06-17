// Cart page: display items, change quantity, remove, show total
// Only logged-in users can access this page
import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getCart, changeQuantity, removeFromCart, getCartTotal, clearCart } from "./cart.js";
import { updateCartCount } from "./main.js";

const cartContent = document.getElementById('cartContent');

// ===== PROTECT PAGE: only logged-in users =====
onAuthStateChanged(auth, (user) => {
  if (!user) {
    // Not logged in — show message and redirect
    cartContent.innerHTML = `
      <div class="empty-cart">
        <h2>Please log in</h2>
        <p>You need to be logged in to view your cart.</p>
        <a href="login.html" class="btn">Log In</a>
      </div>
    `;
  } else {
    renderCart();
  }
});

// ===== RENDER CART =====
function renderCart() {
  const cart = getCart();

  if (cart.length === 0) {
    cartContent.innerHTML = `
      <div class="empty-cart">
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added anything yet.</p>
        <a href="shop.html" class="btn">Start Shopping</a>
      </div>
    `;
    return;
  }

  const itemsHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.imageURL}" alt="${item.name}"
        onerror="this.src='https://via.placeholder.com/100x120/f5f5f5/999?text=UT'" />
      <div class="cart-item-details">
        <div class="cart-item-category">${item.category}</div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">R${item.price.toFixed(2)}</div>
        <div class="qty-controls">
          <button class="qty-btn" data-id="${item.id}" data-action="minus">−</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" data-id="${item.id}" data-action="plus">+</button>
        </div>
        <button class="remove-btn" data-id="${item.id}">Remove</button>
      </div>
    </div>
  `).join('');

  const total = getCartTotal();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  cartContent.innerHTML = `
    <div class="cart-layout">
      <div class="cart-items">
        ${itemsHTML}
      </div>
      <div class="cart-summary">
        <h3>Order Summary</h3>
        <div class="summary-row">
          <span>Items (${itemCount})</span>
          <span>R${total.toFixed(2)}</span>
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <span>Free</span>
        </div>
        <div class="summary-row total">
          <span>Total</span>
          <span>R${total.toFixed(2)}</span>
        </div>
        <button class="btn" id="checkoutBtn">Checkout</button>
      </div>
    </div>
  `;

  attachEvents();
}

// ===== EVENT HANDLERS =====
function attachEvents() {
  // Quantity buttons
  document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const delta = btn.dataset.action === 'plus' ? 1 : -1;
      changeQuantity(id, delta);
      updateCartCount();
      renderCart();
    });
  });

  // Remove buttons
  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      removeFromCart(btn.dataset.id);
      updateCartCount();
      renderCart();
    });
  });

  // Checkout button
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      alert('Order placed successfully! Thank you for shopping with Urban Threads.');
      clearCart();
      updateCartCount();
      renderCart();
    });
  }
}