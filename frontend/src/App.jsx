import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AmbientLayer from './components/ui/AmbientLayer';
import Routes from './Routes';
import { AuthProvider } from './contexts/AuthContext';

function App() {
    return (

        <AuthProvider>
            {/* User Authentication Context Provider */}
        <BrowserRouter>
            {/* Global Ambient Background - Persistent across all routes */}
            <AmbientLayer />
            {/* Main Content Container */}
            <Routes />
        </BrowserRouter>
        </AuthProvider>
    );
}

export default App;