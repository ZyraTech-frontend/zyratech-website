/**
 * Admin Header Component
 * Modern header with search, notifications, and user menu
 */

import React, { useState } from 'react';
import { Bell, Settings, Search, ChevronDown, User, LogOut, Menu, PanelLeftClose, PanelLeft } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logoutUser } from '../../../store/slices/authSlice';
import { useDispatch, useSelector } from 'react-redux';

import { normalizeAvatarUrl } from '../../../utils/avatar';

const Header = ({ onMenuClick, sidebarOpen }) => {
  const { user: hookUser } = useAuth();
  const reduxUser = useSelector((state) => state.auth.user);
  const user = reduxUser || hookUser;
  const { userRole } = useAuth();
  const isSuperAdmin = userRole?.toLowerCase() === 'super_admin' || userRole?.toLowerCase() === 'super admin';
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [, setTick] = useState(0);

  // Listen for avatar changes from profile page or auth state
  React.useEffect(() => {
    const getActiveAvatar = () => normalizeAvatarUrl(localStorage.getItem('admin_avatar') || user?.avatar || null);
    setAvatarUrl(getActiveAvatar());
    setAvatarLoadError(false);

    const handleStorageChange = () => {
      setAvatarUrl(getActiveAvatar());
      setAvatarLoadError(false);
      setTick(t => t + 1);
    };

    window.addEventListener('avatar-updated', handleStorageChange);
    window.addEventListener('user-profile-updated', handleStorageChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('avatar-updated', handleStorageChange);
      window.removeEventListener('user-profile-updated', handleStorageChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [user?.avatar]);

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path === '/admin/dashboard') return 'Dashboard';
    if (path.includes('/admin/users')) return 'Dashboard / Users / Overview';
    if (path.includes('/admin/settings')) return 'Dashboard / Settings';
    return 'Dashboard';
  };

  const displayName = (user?.firstName && user?.lastName)
    ? `${user.firstName} ${user.lastName}`.trim()
    : (user?.name || user?.email || 'User');

  const getInitials = (name) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return name
      ?.split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase() || 'U';
  };

  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logoutUser()).then(() => {
      navigate('/admin/login');
    });
  };

  return (
    <header className="bg-[#f4f6f9]/85 backdrop-blur sticky top-0 z-40">
      <div className="px-4 md:px-6 lg:px-8 py-3.5">
        {/* Top Row: Search, Avatar */}
        <div className="flex items-center justify-between">
          {/* Left: Hamburger + Search Bar */}
          <div className="flex items-center gap-3 flex-1 lg:max-w-xl">
            {/* Hamburger/Toggle Menu Button - always visible */}
            <button
              onClick={onMenuClick}
              className="w-10 h-10 shrink-0 flex items-center justify-center bg-white text-gray-600 hover:text-[#004fa2] rounded-full shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors"
              aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
              title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}
            </button>

            {/* Search Bar - Hidden on mobile, visible on desktop */}
            <div className="hidden md:block flex-1">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search anything..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border-0 rounded-full shadow-[0_1px_2px_rgba(16,24,40,0.04)] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#004fa2]/30 text-sm"
                />
              </div>
            </div>

            {/* Mobile Search Icon */}
            <button className="md:hidden w-10 h-10 flex items-center justify-center bg-white text-gray-600 rounded-full shadow-[0_1px_2px_rgba(16,24,40,0.04)]" aria-label="Search">
              <Search size={18} />
            </button>
          </div>

          {/* Right Side: Avatar, Notifications, Settings */}
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 bg-white rounded-full pl-1 pr-2 sm:pr-3 py-1 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:shadow-[0_4px_12px_rgba(16,24,40,0.06)] transition-shadow"
              >
                <div className="w-8 h-8 bg-[#004fa2] text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 overflow-hidden">
                  {avatarUrl && !avatarLoadError ? (
                    <img
                      key={avatarUrl}
                      src={avatarUrl}
                      alt={displayName || 'Profile'}
                      className="w-full h-full object-cover"
                      onError={() => setAvatarLoadError(true)}
                    />
                  ) : (
                    getInitials(displayName)
                  )}
                </div>
                <span className="hidden sm:block text-sm font-medium text-gray-900 truncate max-w-[100px] sm:max-w-none">{displayName}</span>
                <ChevronDown size={16} className="text-gray-400" />
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-[0_12px_32px_rgba(16,24,40,0.12)] py-1.5 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{displayName}</p>
                    <p className="text-xs text-gray-600">{user?.email}</p>
                  </div>

                  {isSuperAdmin && (
                    <Link
                      to="/admin/settings"
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Settings size={16} />
                      Settings
                    </Link>
                  )}

                  <Link
                    to="/admin/profile"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <User size={16} />
                    Profile
                  </Link>

                  <div className="border-t border-gray-100 my-1"></div>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
