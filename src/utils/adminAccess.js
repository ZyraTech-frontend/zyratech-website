/**
 * Admin access map (D-023): which permission key opens which admin page.
 * The server is the real check (checkPermission on every route); this only decides what the admin SEES.
 * 'super' = super admins only. A path with no rule (dashboard, own profile) is open to every signed-in admin.
 * Keep the keys in step with docs/platform/02-users-roles.md.
 */

// Longest matching prefix wins.
export const ADMIN_ACCESS_RULES = [
  ['/admin/users', 'super'],
  ['/admin/analytics', 'super'],
  ['/admin/tracking', 'super'],
  ['/admin/settings', 'super'],
  ['/admin/activity-logs', 'super'],
  ['/admin/reports', 'super'],
  ['/admin/content', 'content'],
  ['/admin/faq', 'content'],
  ['/admin/testimonials', 'content'],
  ['/admin/impact', 'content'],
  ['/admin/newsletter', 'content'],
  ['/admin/blog', 'blog_articles'],
  ['/admin/gallery', 'gallery'],
  ['/admin/partnerships', 'partnerships'],
  ['/admin/projects', 'projects'],
  ['/admin/project-requests', 'projects'],
  ['/admin/training/applications', 'enrollments'],
  ['/admin/course-applications', 'enrollments'],
  ['/admin/enrollments', 'enrollments'],
  ['/admin/training', 'training_courses'],
  ['/admin/jobs/applications', 'job_applications'],
  ['/admin/jobs', 'jobs'],
  ['/admin/payments', 'transactions'],
  ['/admin/contact-inquiries', 'messages'],
];

const SUPER_ROLES = ['super_admin', 'super admin'];

export const isSuperRole = (role) => !!role && SUPER_ROLES.includes(String(role).toLowerCase());

/** The key (or 'super') a path needs, or null when every admin may open it. */
export const requiredAccessFor = (pathname = '') => {
  const path = String(pathname).split('?')[0].replace(/\/+$/, '') || '/';
  let best = null;
  for (const [prefix, key] of ADMIN_ACCESS_RULES) {
    if ((path === prefix || path.startsWith(prefix + '/')) && (!best || prefix.length > best[0].length)) {
      best = [prefix, key];
    }
  }
  return best ? best[1] : null;
};

/** Can this admin use a permission key (or 'super')? Super admins can use everything. */
export const canUseKey = (key, { role, permissions } = {}) => {
  if (isSuperRole(role)) return true;
  if (!key) return true;
  if (key === 'super') return false;
  return Array.isArray(permissions) && permissions.includes(key);
};

/** Can this admin open this admin path? */
export const canOpenPath = (pathname, access) => canUseKey(requiredAccessFor(pathname), access);
