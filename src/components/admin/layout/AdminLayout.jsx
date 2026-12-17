/**
 * Admin Layout Wrapper
 * Main layout for all admin pages
 */

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import Header from './Header';
import NotificationSystem from '../shared/NotificationSystem';
import { useAuth } from '../../../hooks/useAuth';
import { Navigate } from 'react-router-dom';

const AdminLayout = ({ children }) => {
  const { isAuthenticated } = useAuth();
  // const notifications = useSelector((state) => state.ui.notifications); // Internalized in NotificationSystem
  const [sidebarOpen, setSidebarOpen] = useState(true); // Default open on desktop
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      // Close sidebar by default on mobile
      if (mobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close sidebar on route change (mobile only)
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [children, isMobile]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="flex h-screen bg-[#f4f6f9] overflow-hidden">
      {/* Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900/30 backdrop-blur-[1px] z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container: controls width on desktop */}
      <div
        className={
          isMobile
            ? ''
            : sidebarOpen
              ? 'w-64 transition-all duration-300'
              : 'w-0 transition-all duration-300 overflow-hidden'
        }
      >
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} isMobile={isMobile} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header onMenuClick={toggleSidebar} sidebarOpen={sidebarOpen} />

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="px-4 pb-6 pt-2 md:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>

      {/* Notification System */}
      <NotificationSystem />
    </div>
  );
};

export default AdminLayout;
