/**
 * Admin top bar: logo, the pages of the current section in a pill (like a tab bar), and the user menu.
 * On phones a menu button opens the full menu; the section pill scrolls sideways under the bar.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { logoutUser } from '../../../store/slices/authSlice';
import { normalizeAvatarUrl } from '../../../utils/avatar';
import { teamLabel } from '../../../utils/dashboardOverview';
import { ROLE_PRESETS } from '../../../utils/adminAccess';
import useAdminNav from './useAdminNav';
import MoneyBell from '../payments/MoneyBell';
import { useAdminAccess } from '../../../hooks/useAdminAccess';
import SiteLogo from '../../common/SiteLogo';

const SectionTabs = ({ className = '' }) => {
  const { active } = useAdminNav();
  if (!active) return null;
  const { group, item: current } = active;
  return (
    <nav aria-label={`${group.label} pages`} className={`min-w-0 ${className}`}>
      <div className="flex items-center gap-1 bg-[#f4f6f9] rounded-full p-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="hidden xl:inline px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-400 shrink-0">{group.label}</span>
        {group.items.map((item) => {
          const on = item.to === current.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={on ? 'page' : undefined}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] whitespace-nowrap transition-colors ${on ? 'bg-white text-gray-900 font-semibold shadow-[0_1px_3px_rgba(16,24,40,0.10)]' : 'text-gray-500 hover:text-gray-900'}`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

const UserMenu = () => {
  const { user: hookUser, userRole } = useAuth();
  const reduxUser = useSelector((state) => state.auth.user);
  const user = reduxUser || hookUser;
  const isSuperAdmin = ['super_admin', 'super admin'].includes(String(userRole || '').toLowerCase());
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarError, setAvatarError] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const read = () => { setAvatarUrl(normalizeAvatarUrl(localStorage.getItem('admin_avatar') || user?.avatar || null)); setAvatarError(false); };
    read();
    const events = ['avatar-updated', 'user-profile-updated', 'storage'];
    events.forEach((e) => window.addEventListener(e, read));
    return () => events.forEach((e) => window.removeEventListener(e, read));
  }, [user?.avatar]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const displayName = user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : (user?.name || user?.email || 'Admin');
  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : displayName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  const logout = () => dispatch(logoutUser()).then(() => navigate('/admin/login'));

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full pl-1 pr-2 sm:pr-3 py-1 hover:bg-[#f4f6f9] transition-colors"
      >
        <span className="w-9 h-9 rounded-full bg-[#004fa2] text-white text-xs font-semibold flex items-center justify-center overflow-hidden shrink-0">
          {avatarUrl && !avatarError
            ? <img src={avatarUrl} alt="" className="w-full h-full object-cover" onError={() => setAvatarError(true)} />
            : initials}
        </span>
        <span className="hidden sm:flex flex-col items-start leading-tight">
          <span className="text-[13px] font-medium text-gray-900 max-w-[140px] truncate">{displayName}</span>
          <span className="text-[10.5px] text-gray-400 capitalize">{isSuperAdmin ? 'Super admin' : (teamLabel(user, ROLE_PRESETS) ? `${teamLabel(user, ROLE_PRESETS)} team` : String(user?.role || '').replace(/_/g, ' '))}</span>
        </span>
        <ChevronDown size={15} className="text-gray-400" aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-[0_12px_32px_rgba(16,24,40,0.14)] py-1.5 z-50">
          <div className="px-4 py-2.5 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900 truncate">{displayName}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
          <Link role="menuitem" to="/admin/profile" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
            <User size={15} /> Profile
          </Link>
          {isSuperAdmin && (
            <Link role="menuitem" to="/admin/settings" onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
              <Settings size={15} /> Settings
            </Link>
          )}
          <div className="border-t border-gray-100 my-1" />
          <button role="menuitem" type="button" onClick={logout} className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
            <LogOut size={15} /> Log out
          </button>
        </div>
      )}
    </div>
  );
};

const PaymentAlerts = () => {
  const { can } = useAdminAccess();
  const { user } = useAuth();
  return can('transactions') && user?.id ? <MoneyBell key={user.id} userId={user.id} /> : null;
};

const Header = ({ onMenuClick }) => (
  <header className="relative px-4 md:px-6 lg:px-8 pt-4 pb-5">
    <div className="bg-white rounded-full shadow-[0_1px_3px_rgba(16,24,40,0.05)] flex items-center gap-3 pl-2 pr-2 py-2">
      <button
        type="button"
        onClick={onMenuClick}
        className="lg:hidden w-10 h-10 shrink-0 flex items-center justify-center bg-[#f4f6f9] text-gray-600 rounded-full"
        aria-label="Open menu"
      >
        <Menu size={18} />
      </button>
      <Link to="/admin/dashboard" className="flex items-center gap-2.5 shrink-0 lg:w-[220px] pl-1 lg:pl-2">
        <SiteLogo className="w-9 h-9 object-contain" />
        <span className="hidden sm:block text-[17px] font-semibold text-[#004fa2] tracking-tight">Zyra Tech Hub</span>
      </Link>
      <div className="flex-1 min-w-0 hidden md:flex justify-center">
        <SectionTabs className="max-w-full" />
      </div>
      <div className="ml-auto md:ml-0 shrink-0 lg:min-w-[220px] flex items-center justify-end gap-1"><PaymentAlerts /><UserMenu /></div>
    </div>
    <div className="md:hidden pt-3"><SectionTabs /></div>
  </header>
);

export default Header;
