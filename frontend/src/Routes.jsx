import React from 'react';
import { Routes as RouterRoutes, Route } from 'react-router-dom';

import Story from './pages/story-overview';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import FamilyAchievements from './pages/family-achievements';
import CalendarEvents from './pages/events';
import Confession from './pages/confession';
import FamilyMembers from './pages/members';
import MemberProfile from 'components/MemberProfile';
import EditMemberPage from './pages/members/components/EditMemberPage';
import UserProfile from './pages/user/UserProfile';

import TreePage from './pages/tree';

const Routes = () => {
  return (
    <RouterRoutes>
      <Route path="/" element={<Story />} />
      <Route path="/login" element={<LoginPage />} />
      {/* <Route path="/verify-email" element={<VerifyEmailPage />} /> */} //Không thực hiện chức năng này
      <Route path="/overview" element={<Story />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/achievements" element={<FamilyAchievements />} />
      <Route path="/events" element={<CalendarEvents />} />
      <Route path="/confessions" element={<Confession />} />
      <Route path="/members" element={<FamilyMembers />} />
      <Route path="/members/:id" element={<MemberProfile />} />
      <Route path="/members/:id/edit" element={<EditMemberPage />} />
      <Route path="/explore" element={<TreePage />} />
      <Route path="/family-tree" element={<TreePage hideActions />} />
      <Route path="/family-tree/:id" element={<TreePage hideActions />} />
      <Route path="/profile" element={<UserProfile />} />

    </RouterRoutes>
  );
};

export default Routes;
