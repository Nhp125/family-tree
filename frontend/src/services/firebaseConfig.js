import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Firebase configuration - Optional, only initialize if all env vars are present
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if Firebase config is valid (not using mock/placeholder values)
const isFirebaseConfigValid = () => {
  const apiKey = firebaseConfig.apiKey;
  // Skip initialization if API key is missing or contains placeholder text
  if (!apiKey || apiKey.includes('DEMO') || apiKey.includes('your_') || apiKey === 'undefined') {
    return false;
  }
  return true;
};

// Initialize Firebase only if config is valid
let app = null;
let auth = null;
let googleProvider = null;

if (isFirebaseConfigValid()) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    console.log('Firebase initialized successfully');
  } catch (error) {
    console.warn('Firebase initialization failed:', error.message);
  }
} else {
  console.log('Firebase not configured - using backend-only auth');
}

export { auth, googleProvider };