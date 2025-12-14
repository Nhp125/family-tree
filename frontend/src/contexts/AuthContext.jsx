import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebaseConfig';
import { loginAPI, registerAPI, loginGoogleAPI, logoutAPI } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(prev => prev?.uid === 'mock-admin-id' ? prev : user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  //Wrapper function to handle mock login
  const login = async (email, password) => {
    const result = await loginAPI(email, password);
    
    if (email === 'admin@gmail.com') {
       setCurrentUser(result.user);
    }
    return result;
  };
  //Wrapper function to handle logout
  const logout = async () => {
    await logoutAPI();
    setCurrentUser(null);
  };
  
  // AuthService functions
  const value = {
    currentUser,
    login,           
    register: registerAPI,     
    loginWithGoogle: loginGoogleAPI, 
    logout          
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] text-white">
        <div className="flex flex-col items-center gap-4">
          {/* Spinner */}
          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-medium text-gray-400">Đang kết nối vũ trụ...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};