import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import Dashboard from './pages/Dashboard'
import Workspace from './features/workspace/Workspace'
import LinkManager from './features/links/LinkManager'
import AnalyticsCenter from './features/analytics/AnalyticsCenter'
import LinkHealthMonitor from './features/monitoring/LinkHealthMonitor'
import AutomationScheduler from './features/automation/AutomationScheduler'
import AILinkAssistant from './features/assistant/AILinkAssistant'
import SettingsPage from './features/settings/SettingsPage'
import CloudBackup from './features/backup/CloudBackup'
import UserProfile from './pages/UserProfile'
import SecurityCenter from './features/security/SecurityCenter'
import MainLayout from './layouts/MainLayout'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Protected routes with main layout */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="workspace" element={<Workspace />} />
          <Route path="links" element={<LinkManager />} />
          <Route path="analytics" element={<AnalyticsCenter />} />
          <Route path="monitoring" element={<LinkHealthMonitor />} />
          <Route path="automation" element={<AutomationScheduler />} />
          <Route path="assistant" element={<AILinkAssistant />} />
          <Route path="security" element={<SecurityCenter />} />
          <Route path="backup" element={<CloudBackup />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<UserProfile />} />
        </Route>

        {/* Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}