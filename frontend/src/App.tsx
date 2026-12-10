import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { DemoLoginBar } from './components/common/DemoLoginBar';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { CitizenDashboard } from './pages/dashboards/CitizenDashboard';
import { CollectorDashboard } from './pages/dashboards/CollectorDashboard';
import { RecyclerDashboard } from './pages/dashboards/RecyclerDashboard';
import { GovernmentDashboard } from './pages/dashboards/GovernmentDashboard';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRole?: string }> = ({ children, allowedRole }) => {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user && !localStorage.getItem('ecocycle_auth_token')) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export const AppContent: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-emerald-500 selection:text-white">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Role Dashboards */}
          <Route path="/dashboard/citizen" element={<ProtectedRoute allowedRole="citizen"><CitizenDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/collector" element={<ProtectedRoute allowedRole="collector"><CollectorDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/recycler" element={<ProtectedRoute allowedRole="recycler"><RecyclerDashboard /></ProtectedRoute>} />
          <Route path="/dashboard/government" element={<ProtectedRoute allowedRole="government"><GovernmentDashboard /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute allowedRole="super_admin"><AdminDashboard /></ProtectedRoute>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      {/* Floating 1-Click SIH Demo Switcher */}
      <DemoLoginBar />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
