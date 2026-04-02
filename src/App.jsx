import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from '@/components/ui/toaster';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ensurePortfoliosExist } from '@/lib/initializePortfolios';

// Providers
import { AuthProvider } from '@/contexts/AuthContext';
import { AdminAuthProvider } from '@/contexts/AdminAuthContext';

// Components
import ProtectedAdminRoute from '@/components/ProtectedAdminRoute';
import AdminDashboardLayout from '@/components/AdminDashboardLayout';

// Pages
import SearchLanding from '@/components/SearchLanding';
import PortfolioView from '@/components/PortfolioView';
import ServicePortfolioPage from '@/components/ServicePortfolioPage';
import ProjectStoryPage from '@/components/ProjectStoryPage';
import PortfolioPage from '@/pages/PortfolioPage';
import ServiceNotFound from '@/components/ServiceNotFound';
import AdminLoginPage from '@/pages/AdminLoginPage';
import AdminDashboard from '@/pages/AdminDashboard';
import LeadsPage from '@/pages/LeadsPage';
import MediaLibraryPage from '@/pages/MediaLibraryPage';
import ServicesPage from '@/pages/ServicesPage';
import KeywordsPage from '@/pages/KeywordsPage';
import BookingFormSettingsPage from '@/pages/BookingFormSettingsPage';
import SiteSettingsPage from '@/pages/SiteSettingsPage';
import TeamPage from '@/pages/TeamPage';

// CMS Pages
import ContentManagementDashboard from '@/pages/ContentManagementDashboard';
import PagesManagementPage from '@/pages/PagesManagementPage';
import PortfolioManagementDashboard from '@/pages/PortfolioManagementDashboard';
import ProjectsManagementPanel from '@/components/ProjectsManagementPanel';

// Utilities
import PortfolioCleanupUtility from '@/components/PortfolioCleanupUtility';

function AppInitializer({ children }) {
  useEffect(() => {
    // Run portfolio initialization on startup
    ensurePortfoliosExist();
  }, []);
  return children;
}

function AnimatedRoutes() {
  const location = useLocation();
  const isDev = import.meta.env.DEV;
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/" element={<SearchLanding />} />
        
        {/* Portfolio Routes */}
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/portfolio/:serviceSlug/:projectSlug" element={<ProjectStoryPage />} />
        <Route path="/portfolio/:serviceSlug" element={<ServicePortfolioPage />} />
        
        {/* Fallback for legacy categories if needed */}
        <Route path="/services/:category" element={<PortfolioView />} />
        
        <Route path="/not-found" element={<ServiceNotFound />} />
        
        {/* Admin Login (Unauthenticated) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        
        {/* Protected Admin Routes */}
        <Route path="/admin" element={
          <ProtectedAdminRoute>
            <AdminDashboardLayout />
          </ProtectedAdminRoute>
        }>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          
          <Route path="content/dashboard" element={<ContentManagementDashboard />} />
          <Route path="content/pages" element={<PagesManagementPage />} />
          <Route path="content/sections/:pageId" element={<div>Section Editor (Coming Soon)</div>} />

          <Route path="portfolio-manager" element={<PortfolioManagementDashboard />} />
          <Route path="portfolios" element={<Navigate to="/admin/portfolio-manager" replace />} />
          <Route path="projects" element={<ProjectsManagementPanel />} />

          <Route path="leads" element={<LeadsPage />} />
          <Route path="media" element={<MediaLibraryPage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="keywords" element={<KeywordsPage />} />
          <Route path="booking" element={<BookingFormSettingsPage />} />
          <Route path="settings" element={<SiteSettingsPage />} />
          <Route path="team" element={<TeamPage />} />
          
          {/* Development-only cleanup utility */}
          {isDev && (
            <Route path="cleanup" element={<PortfolioCleanupUtility />} />
          )}
        </Route>
        
        <Route path="/admin-login" element={<Navigate to="/admin/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AdminAuthProvider>
          <BrowserRouter>
            <AppInitializer>
              <div className="w-full min-h-screen bg-background text-foreground font-sans dark">
                <AnimatedRoutes />
                <Toaster />
              </div>
            </AppInitializer>
          </BrowserRouter>
        </AdminAuthProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
