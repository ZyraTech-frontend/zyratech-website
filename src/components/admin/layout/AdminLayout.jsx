/**
 * Admin Layout Wrapper - top bar, left section rail (desktop) / slide-in menu (phones), page area.
 */
import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Header from './Header';
import { AdminRail, MobileMenu } from './Sidebar';
import NotificationSystem from '../shared/NotificationSystem';
import { useAuth } from '../../../hooks/useAuth';

const AdminLayout = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the phone menu whenever the page changes.
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="flex flex-col h-screen bg-[#f4f6f9] overflow-hidden">
      <Header onMenuClick={() => setMenuOpen(true)} />
      <div className="flex flex-1 min-h-0">
        <AdminRail />
        <main className="flex-1 overflow-auto">
          <div className="px-4 pb-8 pt-2 md:px-6 lg:pl-6 lg:pr-8">
            {children}
          </div>
        </main>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <NotificationSystem />
    </div>
  );
};

export default AdminLayout;
