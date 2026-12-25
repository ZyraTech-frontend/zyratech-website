/**
 * Admin Layout Wrapper - rounded top bar, then the page.
 * A page can put an intro (e.g. "Welcome back") above everything with <PageIntro>; the section rail then starts
 * level with the page's first cards, like the reference design.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Header from './Header';
import { AdminRail, MobileMenu } from './Sidebar';
import PhoneReminder from './PhoneReminder';
import NotificationSystem from '../shared/NotificationSystem';
import { useAuth } from '../../../hooks/useAuth';
import { IntroContext } from './introContext';

const AdminLayout = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [introEl, setIntroEl] = useState(null);
  const headerRef = useRef(null);
  const [railHeight, setRailHeight] = useState(null);

  // Close the phone menu whenever the page changes.
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // The rail fills the space beside the page (below the bar and the intro) so its last group sits at the bottom.
  useLayoutEffect(() => {
    const measure = () => {
      const header = headerRef.current?.offsetHeight || 0;
      const intro = introEl?.offsetHeight || 0;
      setRailHeight(Math.max(420, window.innerHeight - header - intro - 24));
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) { if (headerRef.current) ro.observe(headerRef.current); if (introEl) ro.observe(introEl); }
    window.addEventListener('resize', measure);
    return () => { ro?.disconnect(); window.removeEventListener('resize', measure); };
  }, [introEl]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <IntroContext.Provider value={introEl}>
      <div className="flex flex-col h-screen bg-[#f4f6f9] overflow-hidden">
        <div ref={headerRef}><Header onMenuClick={() => setMenuOpen(true)} /></div>
        <div className="flex-1 min-h-0 overflow-auto">
          <div ref={setIntroEl} className="px-4 md:px-6 lg:pl-[120px] lg:pr-8 empty:hidden" />
          <div className="flex items-start">
            <AdminRail height={railHeight} />
            <main className="flex-1 min-w-0 px-4 pb-8 md:px-6 lg:pl-9 lg:pr-8">
              <PhoneReminder />
              {children}
            </main>
          </div>
        </div>
        <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
        <NotificationSystem />
      </div>
    </IntroContext.Provider>
  );
};

export default AdminLayout;
