import React from 'react';
import { Routes as RouterRoutes, Route } from 'react-router-dom';
import Story from './pages/story-overview';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import FamilyAchievements from 'pages/family-achievements';

const Routes = () => {
    return (
        <RouterRoutes>
            <Route path="/" element={<Story />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/overview" element={<Story />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/achievements" element={<FamilyAchievements />} />
        </RouterRoutes>
    );
};

export default Routes;
