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
  ['/admin/settings/email/addresses', 'settings'], // Software team (C-138)
  ['/admin/settings/email/smtp', 'settings'],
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

/**
 * The permission keys the server understands (src/shared/middleware/permission.ts) with plain names,
 * their department and what each one opens. Used by the admin Access screen and the admin form.
 */
export const PERMISSION_CATALOG = [
  { key: 'content', label: 'Website content', department: 'Media', opens: 'Home, About, Services, Benefits, Work with us, QA pages, FAQ, Testimonials, Impact, Newsletter (not the Training, Jobs and Projects pages)' },
  { key: 'blog_articles', label: 'Blog articles', department: 'Media', opens: 'Blog' },
  { key: 'gallery', label: 'Gallery', department: 'Media', opens: 'Gallery albums and media' },
  { key: 'partnerships', label: 'Partnerships', department: 'Media', opens: 'Partnership requests: review, approve, reject and delete' },
  { key: 'projects', label: 'Projects', department: 'Software', opens: 'Projects, project requests, and the words and pictures of the Projects page' },
  { key: 'messages', label: 'Messages and inquiries', department: 'CAO', opens: 'Contact inquiries and messages from the website' },
  { key: 'settings', label: 'Email setup', department: 'Software', opens: 'Email addresses and the email server (not Paystack: super admins only)' },
  { key: 'training_courses', label: 'Training courses', department: 'Training', opens: 'Courses, and the words and pictures of the Training and Programs pages' },
  { key: 'enrollments', label: 'Course applications', department: 'Training', opens: 'Course applications' },
  { key: 'transactions', label: 'Payments', department: 'CAO', opens: 'Payments, receipts, refunds, export and revenue on the dashboard' },
  { key: 'jobs', label: 'Job listings', department: 'CAO', opens: 'Jobs, and the words and pictures of the Jobs page' },
  { key: 'job_applications', label: 'Job applications', department: 'CAO', opens: 'Job applications (CVs, phone numbers)' },
];

/** Plain names of the pages an admin with these keys can open (for the Access screen). */
/**
 * Starting points for the Access screen: ticks a bundle of keys, which can still be adjusted.
 * Decided by DIDY on 2026-12-13; partnerships moved from CAO to Media on 2026-12-26 (C-131). Least privilege: each bundle holds only what that team needs.
 */
export const ROLE_PRESETS = [
  { id: 'media', label: 'Media', keys: ['content', 'blog_articles', 'gallery', 'partnerships'] },
  { id: 'training', label: 'Training', keys: ['training_courses', 'enrollments'] },
  { id: 'cao', label: 'CAO', keys: ['jobs', 'job_applications', 'messages', 'transactions'] },
  { id: 'software', label: 'Software', keys: ['projects', 'settings'] },
];

export const sectionsFor = (permissions = []) =>
  PERMISSION_CATALOG.filter((p) => permissions.includes(p.key)).map((p) => p.label);
