/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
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
import { useEffect, useState } from 'react';
import { SidebarProvider } from '@/context/SidebarContext';
import { auth, db, firebaseEnvironmentConfigured } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function ProtectedDashboard() {
  const [status, setStatus] = useState<'loading' | 'authorized' | 'denied'>('loading');

  useEffect(() => {
    if (!firebaseEnvironmentConfigured || !auth) {
      setStatus('denied');
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStatus('denied');
        return;
      }

      try {
        const token = await user.getIdTokenResult();
        const profile = await getDoc(doc(db, 'users', user.uid));
        const role = token.claims.role ?? profile.data()?.role;
        setStatus(role === 'admin' || role === 'staff' ? 'authorized' : 'denied');
      } catch {
        setStatus('denied');
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (status !== 'authorized') return;
    let lastActivity = Date.now();
    const timeout = 30 * 60 * 1000;
    const activity = () => { lastActivity = Date.now(); };
    const interval = window.setInterval(() => {
      if (Date.now() - lastActivity > timeout) void auth.signOut();
    }, 60 * 1000);
    window.addEventListener('mousemove', activity);
    window.addEventListener('keydown', activity);
    window.addEventListener('touchstart', activity);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('mousemove', activity);
      window.removeEventListener('keydown', activity);
      window.removeEventListener('touchstart', activity);
    };
  }, [status]);

  if (status === 'loading') return <div className="min-h-[60vh]" aria-live="polite" />;
  if (status === 'denied') return <NavigateToLogin />;
  return <DashboardPage />;
}

function NavigateToLogin() {
  const navigate = useNavigate();
  useEffect(() => { navigate('/login', { replace: true }); }, [navigate]);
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
          <Route path="/dashboard" element={<ProtectedDashboard />} />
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
