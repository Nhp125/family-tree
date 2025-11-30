import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AmbientLayer from './components/ui/AmbientLayer';
import Routes from './Routes';

function App() {
    return (
        <BrowserRouter>
            {/* Global Ambient Background - Persistent across all routes */}
            <AmbientLayer />
            {/* Main Content Container */}
            <Routes />
        </BrowserRouter>
    );
}

export default App;