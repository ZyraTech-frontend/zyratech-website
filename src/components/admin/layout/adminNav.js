/**
 * Admin navigation map - one place for the left rail (sections), the top bar (pages of the current
 * section) and the mobile menu. Every page is shown only when useAdminAccess().canPath allows it (D-023);
 * the server still checks every request.
 */
import {
  LayoutDashboard, Globe2, GraduationCap, Briefcase, FolderKanban, Inbox, CreditCard, Mail,
  LineChart, ShieldCheck,
} from 'lucide-react';

export const ADMIN_NAV = [
  {
    id: 'overview', label: 'Overview', icon: LayoutDashboard,
    items: [
      { label: 'Dashboard', to: '/admin/dashboard' },
      { label: 'Analytics', to: '/admin/analytics' },
    ],
  },
  {
    id: 'website', label: 'Website', icon: Globe2,
    items: [
      { label: 'Page text', to: '/admin/content/page-text' },
      { label: 'Hero slides', to: '/admin/content/hero' },
      { label: 'Home: about section', to: '/admin/content/about' },
      { label: 'About page', to: '/admin/content/about-page' },
      { label: 'Services', to: '/admin/content/services' },
      { label: 'Why choose us', to: '/admin/content/benefits' },
      { label: 'Partnership page', to: '/admin/content/partnership' },
      { label: 'Work with us', to: '/admin/content/work-with-us' },
      { label: 'Quality assurance', to: '/admin/content/quality-assurance' },
      { label: 'Blog', to: '/admin/blog' },
      { label: 'Gallery', to: '/admin/gallery' },
      { label: 'Testimonials', to: '/admin/testimonials' },
      { label: 'FAQ', to: '/admin/faq' },
      { label: 'Impact stories', to: '/admin/impact' },
    ],
  },
  {
    id: 'training', label: 'Training', icon: GraduationCap,
    items: [
      { label: 'Courses', to: '/admin/training' },
      { label: 'Course applications', to: '/admin/course-applications' },
      { label: 'Page text', to: '/admin/training/page-text' },
    ],
  },
  {
    id: 'jobs', label: 'Jobs', icon: Briefcase,
    items: [
      { label: 'Job listings', to: '/admin/jobs' },
      { label: 'Page text', to: '/admin/jobs/page-text' },
    ],
  },
  {
    id: 'projects', label: 'Projects', icon: FolderKanban,
    items: [
      { label: 'Projects', to: '/admin/projects' },
      { label: 'Project requests', to: '/admin/project-requests' },
      { label: 'Page text', to: '/admin/projects/page-text' },
    ],
  },
  {
    id: 'inbox', label: 'Inbox', icon: Inbox,
    items: [
      { label: 'Contact inquiries', to: '/admin/contact-inquiries' },
      { label: 'Partnership requests', to: '/admin/partnerships' },
    ],
  },
  {
    id: 'payments', label: 'Payments', icon: CreditCard,
    items: [{ label: 'Payments', to: '/admin/payments' }],
  },
  {
    id: 'newsletter', label: 'Newsletter', icon: Mail,
    items: [
      { label: 'Subscribers', to: '/admin/newsletter' },
      { label: 'Email templates', to: '/admin/newsletter/templates' },
    ],
  },
  {
    id: 'insights', label: 'Insights', icon: LineChart,
    items: [
      { label: 'Website analytics', to: '/admin/tracking/website-analytics' },
      { label: 'User journeys', to: '/admin/tracking/user-journeys' },
      { label: 'Abandoned forms', to: '/admin/tracking/abandoned-forms' },
      { label: 'Reports', to: '/admin/reports' },
    ],
  },
  {
    id: 'system', label: 'System', icon: ShieldCheck,
    items: [
      { label: 'Administrators', to: '/admin/users' },
      { label: 'Activity logs', to: '/admin/activity-logs' },
      { label: 'Settings', to: '/admin/settings' },
      { label: 'Email addresses', to: '/admin/settings/email/addresses' },
      { label: 'Email server', to: '/admin/settings/email/smtp' },
    ],
  },
];

/** Rail clusters, like the reference: main work, then inbox/money, then admin tools. */
export const NAV_CLUSTERS = [
  ['overview', 'website', 'training', 'jobs', 'projects'],
  ['inbox', 'payments', 'newsletter'],
  ['insights', 'system'],
];

const clean = (p = '') => String(p).split('?')[0].replace(/\/+$/, '');

/** True when `pathname` is this page or one of its sub-pages (edit, details…). */
export const matchesPath = (pathname, to) => {
  const path = clean(pathname);
  const target = clean(to);
  return path === target || path.startsWith(`${target}/`);
};

/** The sections and pages this admin may open. Sections with no allowed page are dropped. */
export const visibleNav = (canPath) =>
  ADMIN_NAV
    .map((group) => ({ ...group, items: group.items.filter((item) => canPath(item.to)) }))
    .filter((group) => group.items.length > 0);

/** The page that best matches the address (longest match wins, so /admin/newsletter/templates beats /admin/newsletter). */
export const activeItem = (nav, pathname) => {
  let best = null;
  nav.forEach((group) => group.items.forEach((item) => {
    if (matchesPath(pathname, item.to) && (!best || item.to.length > best.item.to.length)) best = { group, item };
  }));
  return best;
};

/** Pages an admin can open, flattened - used for dashboard shortcuts. */
export const flatItems = (nav) => nav.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label, icon: g.icon })));
