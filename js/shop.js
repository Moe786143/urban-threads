// Shop page: fetch products from Firestore, display, search, filter
import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { addToCart } from "./cart.js";
import { updateCartCount } from "./main.js";

let allProducts = [];
let currentCategory = 'All';
let searchQuery = '';

const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const filterTabs = document.querySelectorAll('.filter-tab');

// ===== FETCH PRODUCTS FROM FIRESTORE =====
async function loadProducts() {
  try {
    const querySnapshot = await getDocs(collection(db, "products"));
    allProducts = [];
    querySnapshot.forEach((doc) => {
      allProducts.push({ id: doc.id, ...doc.data() });
    });

    if (allProducts.length === 0) {
      productGrid.innerHTML = '<div class="empty-message">No products found. Add some in Firestore!</div>';
      return;
    }

    renderProducts();
  } catch (error) {
    console.error("Error loading products:", error);
    productGrid.innerHTML = '<div class="empty-message">Could not load products. Check your connection.</div>';
  }
}

// ===== RENDER PRODUCTS =====
function renderProducts() {
  const filtered = allProducts.filter(p => {
    const matchCategory = currentCategory === 'All' || p.category === currentCategory;
    const matchSearch = !searchQuery ||
      p.name.toLowerCase().includes(searchQuery) ||
      p.category.toLowerCase().includes(searchQuery);
    return matchCategory && matchSearch;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = '<div class="empty-message">No products match your search.</div>';
    return;
  }

  productGrid.innerHTML = '';
  filtered.forEach(product => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-image">
        <img src="${product.imageURL}" alt="${product.name}"
          onerror="this.src='https://via.placeholder.com/400x500/f5f5f5/999?text=Urban+Threads'" />
        <div class="product-quick-add">+ Add to Cart</div>
      </div>
      <div class="product-category">${product.category}</div>
      <div class="product-name">${product.name}</div>
      <div class="product-price">R${product.price.toFixed(2)}</div>
    `;

    // 3D tilt effect on mouse move
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
    });

    // Add to cart on click
    card.addEventListener('click', () => {
      addToCart(product);
      updateCartCount();
      // Quick visual feedback
      const quickAdd = card.querySelector('.product-quick-add');
      const original = quickAdd.textContent;
      quickAdd.textContent = '✓ Added!';
      setTimeout(() => { quickAdd.textContent = original; }, 1000);
    });

    productGrid.appendChild(card);
  });
}

// ===== SEARCH =====
if (searchInput) {
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.toLowerCase().trim();
    renderProducts();
  });
}

// ===== CATEGORY FILTER =====
filterTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    filterTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentCategory = tab.dataset.category;
    renderProducts();
  });
});

// ===== INIT =====
loadProducts();