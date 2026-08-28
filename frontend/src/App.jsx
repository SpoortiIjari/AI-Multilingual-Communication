import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CampaignsPage from './pages/CampaignsPage';
import AiGeneratorPage from './pages/AiGeneratorPage';
import TranslationPage from './pages/TranslationPage';
import BroadcastPage from './pages/BroadcastPage';
import AnalyticsPage from './pages/AnalyticsPage';
import FeedbackDashboardPage from './pages/FeedbackDashboardPage';
import EmergencyPage from './pages/EmergencyPage';
import UserManagementPage from './pages/UserManagementPage';
import SettingsPage from './pages/SettingsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';
import RoleSelection from './pages/RoleSelection';
import RegisterPage from './pages/RegisterPage';
import ReviewPage from './pages/ReviewPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Pages */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage initialMode="login" />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Registration: Role Selection + Per-Role Pages */}
              <Route path="/register" element={<RoleSelection />} />
              <Route path="/register/admin" element={<RegisterPage role="admin" />} />
              <Route path="/register/campaign-manager" element={<RegisterPage role="campaign_manager" />} />
              <Route path="/register/communication-officer" element={<RegisterPage role="communication_officer" />} />

              {/* Core Command Portal Pages */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/campaigns" element={<CampaignsPage />} />
              <Route path="/ai-generator" element={<AiGeneratorPage />} />
              <Route path="/translation" element={<TranslationPage />} />
              <Route path="/broadcast" element={<BroadcastPage />} />
              <Route path="/schedule" element={<BroadcastPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/feedback" element={<FeedbackDashboardPage />} />

              <Route path="/emergency" element={<EmergencyPage />} />
              <Route path="/users" element={<UserManagementPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/review" element={<ReviewPage />} />

              {/* 404 Catch All */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
