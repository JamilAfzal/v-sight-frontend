/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * AppRouter
 *
 * This is the central routing brain of the V Sight application.
 * It decides which top-level view to render based on:
 *  1. The authenticated user's role (from AuthContext)
 *  2. The current "public" flow state (landing → auth → setup)
 *
 * Portal routing (tabs within each portal) is managed inside each portal's
 * own component via the `activeTab` / `onNavigate` props passed from here.
 *
 * Role → Portal mapping:
 *  patient              → PatientPortal
 *  doctor/optometrist/
 *  therapist            → DoctorPortal
 *  admin                → AdminPortal
 *  finance              → FinancePortal
 *  ceo                  → CEOPortal
 *  public               → LandingPage  (or AuthPortal when showAuth=true)
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

// Layout
import Navbar from '../components/layout/Navbar';
import { PortalLayout } from '../components/layout/PortalLayout';

// Public pages
import LandingPage from '../pages/landing/LandingPage';
import { AuthPortal } from '../pages/auth/AuthPortal';

// Role-based portals
import { PatientPortal } from '../pages/patient/PatientPortal';
import { DoctorPortal } from '../pages/doctor/DoctorPortal';
import { AdminPortal } from '../pages/admin/AdminPortal';
import { FinancePortal } from '../pages/finance/FinancePortal';
import { CEOPortal } from '../pages/ceo/CEOPortal';

import { Role } from '../types/index';

const AppRouter: React.FC = () => {
  const { role } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Allow Navbar "Sign In" button to trigger the auth flow from anywhere
  useEffect(() => {
    const handleNavAuth = () => setShowAuth(true);
    window.addEventListener('nav-auth', handleNavAuth);
    return () => window.removeEventListener('nav-auth', handleNavAuth);
  }, []);

  // ─── Public (unauthenticated) flow ───────────────────────────────────────
  if (role === 'public') {
    if (showAuth) {
      return <AuthPortal onBack={() => setShowAuth(false)} />;
    }

    return (
      <div className="font-sans antialiased text-white selection:text-white central-bg-color">
        {/* Animated mesh gradient background */}
        <div className="mesh-gradient-bg">
          <div className="mesh-gradient-1" />
          <div className="mesh-gradient-2" />
        </div>

        <Navbar onSignInClick={() => setShowAuth(true)} />

        <main>
          <LandingPage onStart={() => setShowAuth(true)} />
        </main>
      </div>
    );
  }

  // ─── Authenticated portal routing ────────────────────────────────────────
  const renderPortal = () => {
    switch (role as Role) {
      case 'patient':
        return <PatientPortal activeTab={activeTab} />;

      case 'doctor':
      case 'optometrist':
      case 'therapist':
        return <DoctorPortal activeTab={activeTab} />;

      case 'admin':
        return <AdminPortal activeTab={activeTab} setActiveTab={setActiveTab} />;

      case 'finance':
        return <FinancePortal activeTab={activeTab} />;

      case 'ceo':
        return <CEOPortal activeTab={activeTab} onNavigate={setActiveTab} />;

      default:
        return null;
    }
  };

  return (
    <PortalLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderPortal()}
    </PortalLayout>
  );
};

export default AppRouter;
