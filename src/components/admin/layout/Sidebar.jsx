/**
 * Admin Sidebar Navigation Component
 * Clean light sidebar with collapsible menus for organized content
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  BookOpen,
  GraduationCap,
  CreditCard,
  Briefcase,
  Image,
  MessageSquare,
  FileText,
  FolderKanban,
  Handshake,
  Inbox,
  Mail,
  HelpCircle,
  MessageCircle,
  TrendingUp,
  ClipboardList,
  FileBarChart,
  LogOut,
  X,
  CheckCircle,
  Quote,
  Layout,
  UserPlus,
  ShieldCheck,
  MousePointerClick,
  FileX,
  Globe,
  Home,
  Info,
  ChevronDown,
  Layers
} from 'lucide-react';
import { useAdminAccess } from '../../../hooks/useAdminAccess';
import { useAuth } from '../../../hooks/useAuth';

import { logoutUser } from '../../../store/slices/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { normalizeAvatarUrl } from '../../../utils/avatar';

/**
 * Collapsible Menu Component
 * Groups related content items in the sidebar
 */
const CollapsibleMenu = ({ title, icon: Icon, children, defaultOpen = false }) => {
  const { canPath } = useAdminAccess();
  const kids = React.Children.toArray(children).filter((c) => c && c.props);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  if (kids.length && !kids.some((c) => !c.props.to || canPath(c.props.to))) return null;
  
  return (
    <div className="space-y-1">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-3 py-2 text-[13.5px] text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-xl transition-colors"
      >
        <div className="flex items-center gap-3">
          <Icon size={18} className="text-gray-400" />
          <span className="font-medium">{title}</span>
        </div>
        <ChevronDown size={16} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="pl-2 space-y-0.5 border-l border-gray-100 ml-5">
          {children}
        </div>
      )}
    </div>
  );
};

/**
 * Sub-menu link component for use within CollapsibleMenu
 */
const SubMenuLink = ({ to, children, isActive }) => {
  const { canPath } = useAdminAccess();
  if (!canPath(to)) return null;
  return (
  <Link
    to={to}
    className={`block px-3 py-1.5 text-[13px] rounded-lg transition-colors ${
      isActive
        ? 'text-[#004fa2] font-semibold bg-[#004fa2]/[0.06]'
        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    {children}
  </Link>
  );
};

/** A nav link that only shows when the admin may open the page (D-023). */
const GuardedLink = ({ to, children, ...rest }) => {
  const { canPath } = useAdminAccess();
  if (!canPath(to)) return null;
  return <Link to={to} {...rest}>{children}</Link>;
};

/** A section title that only shows when at least one of its pages is allowed. */
const SectionHeading = ({ title, paths, className = 'pt-4 pb-1.5' }) => {
  const { canPath } = useAdminAccess();
  if (!paths.some((p) => canPath(p))) return null;
  return (
    <div className={className}>
      <p className="px-3 text-[10.5px] font-semibold text-gray-400 uppercase tracking-[0.08em]">{title}</p>
    </div>
  );
};

const Sidebar = ({ isOpen, onClose, isMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const reduxUser = useSelector((state) => state.auth.user);
  const user = reduxUser || authUser;
  const { userRole } = useAuth();
  const isSuperAdmin = userRole?.toLowerCase() === 'super_admin' || userRole?.toLowerCase() === 'super admin';

  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [, setTick] = useState(0);

  React.useEffect(() => {
    const getActive = () => normalizeAvatarUrl(localStorage.getItem('admin_avatar') || user?.avatar || null);
    setAvatarUrl(getActive());
    setAvatarLoadError(false);

    const handleSync = () => {
      setAvatarUrl(getActive());
      setAvatarLoadError(false);
      setTick(t => t + 1);
    };

    window.addEventListener('avatar-updated', handleSync);
    window.addEventListener('user-profile-updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('avatar-updated', handleSync);
      window.removeEventListener('user-profile-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [user?.avatar]);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logoutUser()).then(() => {
      navigate('/admin/login');
    });
  };

  return (
    <div className={`
      ${isMobile ? 'fixed inset-y-0 left-0 z-50' : 'relative'}
      h-screen w-64 bg-white border-r border-gray-100 text-gray-700 flex flex-col shrink-0
      transform transition-all duration-300 ease-in-out
      ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      ${!isOpen && !isMobile ? 'w-0 overflow-hidden' : ''}
    `}>
      {/* Logo/Brand */}
      <div className="px-5 py-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-white rounded-xl border border-gray-100 flex items-center justify-center p-1 shrink-0 w-10 h-10 overflow-hidden">
              <img decoding="async"
                src="/zyrateclogopng.webp"
                alt="ZyraTech"
                loading="eager"
                fetchPriority="high"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-gray-900 leading-tight truncate">Zyra Tech Hub</p>
              <p className="text-gray-400 text-[11px] truncate mt-0.5">Admin</p>
            </div>
          </div>
          {/* Close button - visible on mobile only */}
          {isMobile && (
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors shrink-0 ml-2"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto pb-3 px-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="space-y-0.5">
          {/* Dashboard */}
          <GuardedLink
            to="/admin/dashboard"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/dashboard')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <LayoutDashboard size={18} />
            <span className="font-medium">Dashboard</span>
          </GuardedLink>

          {/* Analytics (Super Admin Only) */}
          {isSuperAdmin && (
            <GuardedLink
              to="/admin/analytics"
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/analytics')
                ? 'bg-[#004fa2] text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
                }`}
            >
              <BarChart3 size={18} />
              <span className="font-medium">Analytics</span>
            </GuardedLink>
          )}

          {/* Analytics & Tracking Section (Super Admin Only) */}
          {isSuperAdmin && (
            <>
              <SectionHeading title="Analytics & Tracking" paths={["/admin/tracking/abandoned-forms", "/admin/tracking/user-journeys", "/admin/tracking/website-analytics"]} className="pt-3 pb-1.5" />

              <GuardedLink
                to="/admin/tracking/website-analytics"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/tracking/website-analytics')
                  ? 'bg-[#004fa2] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
                  }`}
              >
                <Globe size={18} />
                <span className="font-medium">Website Analytics</span>
              </GuardedLink>

              <GuardedLink
                to="/admin/tracking/user-journeys"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/tracking/user-journeys')
                  ? 'bg-[#004fa2] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
                  }`}
              >
                <MousePointerClick size={18} />
                <span className="font-medium">User Journeys</span>
              </GuardedLink>

              <GuardedLink
                to="/admin/tracking/abandoned-forms"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/tracking/abandoned-forms')
                  ? 'bg-[#004fa2] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
                  }`}
              >
                <FileX size={18} />
                <span className="font-medium">Abandoned Forms</span>
              </GuardedLink>
            </>
          )}

          {/* ===== CONTENT PAGES SECTION ===== */}
          <SectionHeading title="Content Pages" paths={["/admin/content/about", "/admin/content/benefits", "/admin/content/hero", "/admin/content/partnership", "/admin/content/quality-assurance", "/admin/content/services", "/admin/content/work-with-us"]} className="pt-4 pb-1.5" />

          {/* Home Page */}
          <CollapsibleMenu 
            title="Home Page" 
            icon={Home}
            defaultOpen={location.pathname.includes('/content/hero')}
          >
            <SubMenuLink 
              to="/admin/content/hero"
              isActive={location.pathname === '/admin/content/hero'}
            >
              Hero Slides
            </SubMenuLink>
          </CollapsibleMenu>

          {/* About Page */}
          <CollapsibleMenu 
            title="About Page" 
            icon={Info}
            defaultOpen={location.pathname.includes('/content/about')}
          >
            <SubMenuLink 
              to="/admin/content/about"
              isActive={location.pathname === '/admin/content/about'}
            >
              All Sections
            </SubMenuLink>
          </CollapsibleMenu>

          {/* Services & Benefits Page */}
          <CollapsibleMenu 
            title="Services Page" 
            icon={Briefcase}
            defaultOpen={location.pathname.includes('/content/services') || location.pathname.includes('/content/benefits')}
          >
            <SubMenuLink 
              to="/admin/content/services"
              isActive={location.pathname === '/admin/content/services'}
            >
              Services
            </SubMenuLink>
            <SubMenuLink 
              to="/admin/content/benefits"
              isActive={location.pathname === '/admin/content/benefits'}
            >
              Why Choose Us
            </SubMenuLink>
          </CollapsibleMenu>

          {/* Partnership Page */}
          <CollapsibleMenu 
            title="Partnership Page" 
            icon={Handshake}
            defaultOpen={location.pathname.includes('/content/partnership')}
          >
            <SubMenuLink 
              to="/admin/content/partnership"
              isActive={location.pathname === '/admin/content/partnership'}
            >
              All Sections
            </SubMenuLink>
          </CollapsibleMenu>

          {/* Work With Us Page */}
          <CollapsibleMenu 
            title="Work With Us" 
            icon={UserPlus}
            defaultOpen={location.pathname.includes('/content/work-with-us')}
          >
            <SubMenuLink 
              to="/admin/content/work-with-us"
              isActive={location.pathname === '/admin/content/work-with-us'}
            >
              All Sections
            </SubMenuLink>
          </CollapsibleMenu>

          {/* Quality Assurance Page */}
          <CollapsibleMenu 
            title="Quality Assurance" 
            icon={ShieldCheck}
            defaultOpen={location.pathname.includes('/content/quality-assurance')}
          >
            <SubMenuLink 
              to="/admin/content/quality-assurance"
              isActive={location.pathname === '/admin/content/quality-assurance'}
            >
              All Sections
            </SubMenuLink>
          </CollapsibleMenu>

          {/* ===== OTHER CONTENT SECTION ===== */}
          <SectionHeading title="Content Management" paths={["/admin/blog", "/admin/faq", "/admin/gallery", "/admin/jobs", "/admin/project-requests", "/admin/projects", "/admin/testimonials"]} className="pt-4 pb-1.5" />

          <GuardedLink
            to="/admin/blog"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/blog')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <BookOpen size={18} />
            <span className="font-medium">Blog Articles</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/jobs"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/jobs')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <Briefcase size={18} />
            <span className="font-medium">Job Listings</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/gallery"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/gallery')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <Image size={18} />
            <span className="font-medium">Gallery</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/projects"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/projects')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <FolderKanban size={18} />
            <span className="font-medium">Projects</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/project-requests"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/project-requests')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <Inbox size={18} />
            <span className="font-medium">Project Requests</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/faq"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/faq')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <HelpCircle size={18} />
            <span className="font-medium">FAQ</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/testimonials"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/testimonials')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <MessageCircle size={18} />
            <span className="font-medium">Testimonials</span>
          </GuardedLink>

          {/* Training Section */}
          <SectionHeading title="Training" paths={["/admin/course-applications", "/admin/training"]} className="pt-4 pb-1.5" />

          <GuardedLink
            to="/admin/training"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/training')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <GraduationCap size={18} />
            <span className="font-medium">Training Courses</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/course-applications"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${location.pathname.startsWith('/admin/course-applications')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <Layers size={18} />
            <span className="font-medium">Course Applications</span>
          </GuardedLink>

          {/* Inquiries & Communications Section */}
          <SectionHeading title="Inquiries & Communications" paths={["/admin/contact-inquiries", "/admin/partnerships"]} className="pt-4 pb-1.5" />

          <GuardedLink
            to="/admin/partnerships"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/partnerships')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <Handshake size={18} />
            <span className="font-medium">Partnership Requests</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/contact-inquiries"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/contact-inquiries')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <Inbox size={18} />
            <span className="font-medium">Contact Inquiries</span>
          </GuardedLink>

          {/* Business Operations Section */}
          <SectionHeading title="Business" paths={["/admin/impact", "/admin/newsletter", "/admin/newsletter/templates", "/admin/payments"]} className="pt-4 pb-1.5" />

          <GuardedLink
            to="/admin/payments"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/payments')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <CreditCard size={18} />
            <span className="font-medium">Payments</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/impact"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/impact')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <TrendingUp size={18} />
            <span className="font-medium">Impact Stories</span>
          </GuardedLink>

          <GuardedLink
            to="/admin/newsletter"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/newsletter')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <Mail size={18} />
            <span className="font-medium">Newsletter</span>
          </GuardedLink>
<GuardedLink
            to="/admin/newsletter/templates"
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/newsletter/templates')
              ? 'bg-[#004fa2] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
              }`}
          >
            <Mail size={18} />
            <span className="font-medium">Email Templates</span>
          </GuardedLink>

          {/* System Section (Super Admin Only) */}
          {isSuperAdmin && (
            <>
              <SectionHeading title="System" paths={["/admin/activity-logs", "/admin/reports", "/admin/settings", "/admin/users"]} className="pt-4 pb-1.5" />

              <GuardedLink
                to="/admin/users"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/users')
                  ? 'bg-[#004fa2] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
                  }`}
              >
                <Users size={18} />
                <span className="font-medium">Administrators</span>
              </GuardedLink>

              <GuardedLink
                to="/admin/settings"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/settings')
                  ? 'bg-[#004fa2] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
                  }`}
              >
                <Settings size={18} />
                <span className="font-medium">Settings</span>
              </GuardedLink>

              <GuardedLink
                to="/admin/activity-logs"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/activity-logs')
                  ? 'bg-[#004fa2] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
                  }`}
              >
                <ClipboardList size={18} />
                <span className="font-medium">Activity Logs</span>
              </GuardedLink>

              <GuardedLink
                to="/admin/reports"
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13.5px] transition-colors ${isActive('/admin/reports')
                  ? 'bg-[#004fa2] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 [&_svg]:text-gray-400'
                  }`}
              >
                <FileBarChart size={18} />
                <span className="font-medium">Reports</span>
              </GuardedLink>
            </>
          )}
        </div>
      </nav>

      {/* User Info & Logout */}
      <div className="p-3">
        <div className="flex items-center gap-3 rounded-2xl bg-gray-50 p-2.5">
          {normalizeAvatarUrl(avatarUrl || user?.avatar) && !avatarLoadError ? (
            <img
              key={normalizeAvatarUrl(avatarUrl || user?.avatar)}
              src={normalizeAvatarUrl(avatarUrl || user?.avatar)}
              alt="Profile"
              className="w-9 h-9 rounded-full object-cover shrink-0"
              onError={() => setAvatarLoadError(true)}
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#004fa2] flex items-center justify-center font-semibold text-white text-xs shrink-0">
              {((user?.firstName?.[0] || '') + (user?.lastName?.[0] || '')) || 'AU'}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold truncate text-gray-900">
              {(user?.firstName && user?.lastName) ? `${user.firstName} ${user.lastName}`.trim() : (user?.name || user?.email || 'Admin')}
            </div>
            <div className="text-[11px] text-gray-400 capitalize truncate">{user?.role?.replace(/_/g, ' ')}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

