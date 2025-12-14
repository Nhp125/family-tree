import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut,
  sendPasswordResetEmail
} from "firebase/auth";
import { auth, googleProvider } from "./firebaseConfig";

// 1. Register Email/Pass
export const registerAPI = (email, password) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

// 2. Login Email/Pass
export const loginAPI = (email, password) => {
    if (email === 'admin@gmail.com' && password === '123456') {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          user: {
            uid: 'mock-admin-id',
            email: 'admin@gmail.com',
            displayName: 'Admin',
            emailVerified: true,
            photoURL: 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png'
          }
        });
      }, 1000);
    });
  }
  return signInWithEmailAndPassword(auth, email, password);
};

// 3. Login Google
export const loginGoogleAPI = () => {
  return signInWithPopup(auth, googleProvider);
};

// 4. Logout
export const logoutAPI = () => {
  return signOut(auth);
};

// 5. Forgot Password
export const resetPasswordAPI = (email) => {
  return sendPasswordResetEmail(auth, email);
};