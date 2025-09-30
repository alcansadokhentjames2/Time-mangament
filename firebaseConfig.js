// firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // ✅ import auth

const firebaseConfig = {
  apiKey: "AIzaSyADPTEGXfg0o2JHsTw0ZXfJQKQKg2oQzD4",
  authDomain: "kja-app-ebe9a.firebaseapp.com",
  projectId: "kja-app-ebe9a",
  storageBucket: "kja-app-ebe9a.firebasestorage.app",
  messagingSenderId: "896673071818",
  appId: "1:896673071818:web:1a5dd1ee092c65060f2a33"
};

// Initialize Firebase once
const app = initializeApp(firebaseConfig);

// Firestore
export const db = getFirestore(app);

// Auth
export const auth = getAuth(app);
