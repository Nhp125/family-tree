import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import AmbientLayer from './components/ui/AmbientLayer';
import Routes from './Routes';
import { AuthProvider } from './contexts/AuthContext';

function App() {
    return (
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <AuthProvider>
                {/* User Authentication Context Provider */}
                <BrowserRouter>
                    {/* Global Ambient Background - Persistent across all routes */}
                    <AmbientLayer />
                    {/* Main Content Container */}
                    <Routes />
                </BrowserRouter>
            </AuthProvider>
        </GoogleOAuthProvider>
    );
}

export default App;
