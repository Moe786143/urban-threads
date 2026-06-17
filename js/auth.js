// Authentication logic: signup, login, logout, session handling
import { auth } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// ===== TRACK LOGIN STATE ACROSS ALL PAGES =====
// Updates the navbar to show user email + logout, or a login link
onAuthStateChanged(auth, (user) => {
  const navUser = document.getElementById('navUser');
  const navAuthLink = document.getElementById('navAuthLink');

  if (user) {
    // User is logged in
    if (navUser) navUser.textContent = user.email;
    if (navAuthLink) {
      navAuthLink.textContent = 'Logout';
      navAuthLink.href = '#';
      navAuthLink.onclick = (e) => {
        e.preventDefault();
        signOut(auth).then(() => {
          window.location.href = 'index.html';
        });
      };
    }
  } else {
    // No user logged in
    if (navUser) navUser.textContent = '';
    if (navAuthLink) {
      navAuthLink.textContent = 'Login';
      navAuthLink.href = 'login.html';
      navAuthLink.onclick = null;
    }
  }
});

// ===== SIGNUP / LOGIN FORM HANDLING (only runs on login.html) =====
const authForm = document.getElementById('authForm');

if (authForm) {
  const authMessage = document.getElementById('authMessage');
  const submitBtn = document.getElementById('authSubmitBtn');
  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  let mode = 'login'; // 'login' or 'signup'

  // Switch between login and signup tabs
  loginTab.addEventListener('click', () => {
    mode = 'login';
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    submitBtn.textContent = 'Log In';
    clearMessage();
  });

  signupTab.addEventListener('click', () => {
    mode = 'signup';
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    submitBtn.textContent = 'Sign Up';
    clearMessage();
  });

  // Handle form submit
  authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    // Basic validation
    if (!email || !password) {
      showMessage('Please fill in all fields.', 'error');
      return;
    }
    if (password.length < 6) {
      showMessage('Password must be at least 6 characters.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Please wait...';

    if (mode === 'signup') {
      createUserWithEmailAndPassword(auth, email, password)
        .then(() => {
          showMessage('Account created! Redirecting...', 'success');
          setTimeout(() => window.location.href = 'shop.html', 1200);
        })
        .catch((error) => {
          showMessage(friendlyError(error.code), 'error');
          submitBtn.disabled = false;
          submitBtn.textContent = 'Sign Up';
        });
    } else {
      signInWithEmailAndPassword(auth, email, password)
        .then(() => {
          showMessage('Logged in! Redirecting...', 'success');
          setTimeout(() => window.location.href = 'shop.html', 1200);
        })
        .catch((error) => {
          showMessage(friendlyError(error.code), 'error');
          submitBtn.disabled = false;
          submitBtn.textContent = 'Log In';
        });
    }
  });

  function showMessage(text, type) {
    authMessage.textContent = text;
    authMessage.className = `auth-message ${type}`;
  }

  function clearMessage() {
    authMessage.textContent = '';
    authMessage.className = 'auth-message';
  }

  // Convert Firebase error codes into friendly messages
  function friendlyError(code) {
    switch (code) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Try logging in.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password is too weak. Use at least 6 characters.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Incorrect email or password.';
      default:
        return 'Something went wrong. Please try again.';
    }
  }
}