// Firebase configuration and initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBqqKFd0AsJtN5kQgJElYOnJbNm8OMy1BA",
  authDomain: "urbanthreadsstore-49054.firebaseapp.com",
  projectId: "urbanthreadsstore-49054",
  storageBucket: "urbanthreadsstore-49054.firebasestorage.app",
  messagingSenderId: "307494689701",
  appId: "1:307494689701:web:a447841ce4b9ffec7c664c"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export auth and database so other files can use them
export const auth = getAuth(app);
export const db = getFirestore(app);