/**
 * Admin left rail (desktop) and slide-in menu (mobile).
 * Desktop: one icon per section in rounded white clusters; hover or keyboard focus shows the section's pages.
 * Mobile: a drawer with every section and page written out.
 * Only sections and pages this admin may open are shown (adminNav + useAdminAccess, D-023).
 */
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { LogOut, UserRound, X } from 'lucide-react';
import { logoutUser } from '../../../store/slices/authSlice';
import { NAV_CLUSTERS } from './adminNav';
import useAdminNav from './useAdminNav';
import SiteLogo from '../../common/SiteLogo';

const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return () => dispatch(logoutUser()).then(() => navigate('/admin/login'));
};

const railBtn = (on) =>
  `w-11 h-11 rounded-full flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 ${
    on ? 'bg-[#004fa2] text-white shadow-sm' : 'text-gray-500 hover:text-[#004fa2] hover:bg-[#004fa2]/[0.06]'
  }`;

/** One rail icon with its flyout of pages. */
const RailSection = ({ group, isActive, pathname, activeTo }) => {
  const Icon = group.icon;
  return (
    <li className="relative group/rail">
      <Link to={group.items[0].to} className={railBtn(isActive)} aria-label={group.label} aria-current={isActive ? 'page' : undefined}>
        <Icon size={19} aria-hidden="true" />
      </Link>
      {/* Flyout: shown on hover and when anything inside has keyboard focus */}
      <div
        className="absolute left-full -top-2 pl-3 z-50 invisible opacity-0 -translate-x-1 group-hover/rail:visible group-hover/rail:opacity-100 group-hover/rail:translate-x-0 group-focus-within/rail:visible group-focus-within/rail:opacity-100 group-focus-within/rail:translate-x-0 transition-all duration-150"
      >
        <div className="min-w-[200px] bg-white rounded-2xl shadow-[0_12px_32px_rgba(16,24,40,0.14)] p-2">
          <p className="px-3 pt-1.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-400">{group.label}</p>
          <ul>
            {group.items.map((item) => {
              const on = item.to === activeTo;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={`block rounded-xl px-3 py-2 text-[13.5px] whitespace-nowrap transition-colors ${on ? 'bg-[#004fa2]/[0.07] text-[#004fa2] font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </li>
  );
};

export const AdminRail = ({ height }) => {
  const { nav, active, pathname } = useAdminNav();
  const logout = useLogout();
  const byId = Object.fromEntries(nav.map((g) => [g.id, g]));
  const clusters = NAV_CLUSTERS.map((ids) => ids.map((id) => byId[id]).filter(Boolean)).filter((c) => c.length);

  return (
    <nav
      aria-label="Admin sections"
      className="hidden lg:flex flex-col justify-between w-[84px] shrink-0 pl-4 pb-4 sticky top-0 self-start z-40"
      style={height ? { height } : undefined}
    >
      <div className="space-y-4">
        {clusters.map((groups, i) => (
          <ul key={i} className="bg-white rounded-full p-1.5 space-y-1.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            {groups.map((g) => (
              <RailSection key={g.id} group={g} isActive={active?.group.id === g.id} pathname={pathname} activeTo={active?.item.to} />
            ))}
          </ul>
        ))}
      </div>
      <ul className="bg-white rounded-full p-1.5 space-y-1.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] mt-4">
        <li className="relative group/rail">
          <Link to="/admin/profile" className={railBtn(pathname.startsWith('/admin/profile'))} aria-label="Your profile">
            <UserRound size={19} aria-hidden="true" />
          </Link>
          <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 whitespace-nowrap rounded-lg bg-gray-900 text-white text-xs px-2 py-1 opacity-0 group-hover/rail:opacity-100 transition-opacity">Your profile</span>
        </li>
        <li className="relative group/rail">
          <button type="button" onClick={logout} className={`${railBtn(false)} hover:!text-red-600 hover:!bg-red-50`} aria-label="Log out">
            <LogOut size={19} aria-hidden="true" />
          </button>
          <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 whitespace-nowrap rounded-lg bg-gray-900 text-white text-xs px-2 py-1 opacity-0 group-hover/rail:opacity-100 transition-opacity">Log out</span>
        </li>
      </ul>
    </nav>
  );
};

export const MobileMenu = ({ open, onClose }) => {
  const { nav, active } = useAdminNav();
  const logout = useLogout();
  if (!open) return null;
  return (
    <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Admin menu">
      <button type="button" className="absolute inset-0 bg-gray-900/30" aria-label="Close menu" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 w-[290px] max-w-[85vw] bg-white flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2.5">
            <SiteLogo className="w-9 h-9 object-contain" />
            <span className="text-[15px] font-semibold text-gray-900">Zyra Tech Hub</span>
          </div>
          <button type="button" onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-4">
          {nav.map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.id}>
                <p className="flex items-center gap-2 px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-400">
                  <Icon size={14} aria-hidden="true" />{g.label}
                </p>
                <ul className="space-y-0.5">
                  {g.items.map((item) => {
                    const on = active?.item.to === item.to;
                    return (
                      <li key={item.to}>
                        <Link to={item.to} onClick={onClose} className={`block rounded-xl px-3 py-2 text-sm ${on ? 'bg-[#004fa2] text-white font-medium' : 'text-gray-700 hover:bg-gray-50'}`}>
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
        <div className="p-3 border-t border-gray-100 flex gap-2">
          <Link to="/admin/profile" onClick={onClose} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gray-50 py-2.5 text-sm text-gray-700">
            <UserRound size={16} /> Profile
          </Link>
          <button type="button" onClick={logout} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-50 py-2.5 text-sm text-red-600">
            <LogOut size={16} /> Log out
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminRail;
