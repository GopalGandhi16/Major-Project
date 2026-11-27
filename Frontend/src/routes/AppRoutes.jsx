import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layout
import AppLayout from '../components/layout/AppLayout';

// Public Pages
import LandingPage from '../pages/Landing/LandingPage';
import LoginPage from '../pages/Auth/LoginPage';
import RegisterPage from '../pages/Auth/RegisterPage';

// Protected Pages
import DashboardPage from '../pages/Dashboard/DashboardPage';
import ProfilePage from '../pages/Profile/ProfilePage';
import ResumePage from '../pages/Resume/ResumePage';
import JobDescriptionPage from '../pages/JobDescription/JobDescriptionPage';
import SkillGapPage from '../pages/SkillGap/SkillGapPage';
import CompaniesPage from '../pages/Companies/CompaniesPage';
import CompanyDetailPage from '../pages/CompanyDetail/CompanyDetailPage';
import PreparationPage from '../pages/Preparation/PreparationPage';
import PreparationDetailPage from '../pages/Preparation/PreparationDetailPage';
import MockInterviewPage from '../pages/MockInterview/MockInterviewPage';
import InterviewSessionPage from '../pages/MockInterview/InterviewSessionPage';
import SettingsPage from '../pages/Settings/SettingsPage';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Application Routes wrapped with AppLayout */}
      <Route path="/app" element={<AppLayout />}>
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="resume" element={<ResumePage />} />
        <Route path="job-description" element={<JobDescriptionPage />} />
        <Route path="skill-gap" element={<SkillGapPage />} />
        <Route path="companies" element={<CompaniesPage />} />
        <Route path="companies/:companyId" element={<CompanyDetailPage />} />
        <Route path="preparation" element={<PreparationPage />} />
        <Route path="preparation/:planId" element={<PreparationDetailPage />} />
        <Route path="interview" element={<MockInterviewPage />} />
        <Route path="interview/:sessionId" element={<InterviewSessionPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
