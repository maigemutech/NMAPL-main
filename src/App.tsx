/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/common/Navbar';
import { Footer } from '@/components/common/Footer';
import Home from '@/pages/Home';
import ProjectsPage from '@/pages/Projects';
import EstateDetailsPage from '@/pages/EstateDetails';
import PropertiesPage from '@/pages/Properties';
import PropertyDetailsPage from '@/pages/PropertyDetails';
import ApplicationPage from '@/pages/Application';
import LoginPage from '@/pages/Login';
import DashboardPage from '@/pages/Dashboard';
import AboutPage from '@/pages/About';
import ContactPage from '@/pages/Contact';
import PoliciesPage from '@/pages/Policies';
import AboutPages from '@/pages/AboutPages';
import PlaceholderPage from '@/pages/Placeholder';
import { Toaster } from '@/components/ui/sonner';
import { useEffect } from 'react';
import { SidebarProvider } from '@/context/SidebarContext';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<EstateDetailsPage />} />
          <Route path="/properties" element={<PropertiesPage />} />
          <Route path="/properties/:id" element={<PropertyDetailsPage />} />
          <Route path="/application" element={<ApplicationPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/about/:section" element={<AboutPages />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<PoliciesPage />} />
          <Route path="/privacy" element={<PoliciesPage />} />
          <Route path="/policies/:type" element={<PoliciesPage />} />
        </Routes>
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <SidebarProvider>
        <ScrollToTop />
        <AppContent />
      </SidebarProvider>
    </Router>
  );
}
