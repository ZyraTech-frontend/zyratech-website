/**
 * Helpers for the admin Projects screens (C-072). Pure functions, tested in projectAdmin.test.js.
 */

export const REQUEST_STATUSES = ['pending', 'approved', 'rejected'];
export const PACKAGES = {
  'student-projects': 'Student',
  'business-projects': 'Business',
  enterprise: 'Enterprise',
};
export const PROJECT_STATUSES = ['published', 'draft', 'archived'];

const nf = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** "20000" → "GHS 20,000"; "$5,000 - $10,000" → "GHS 5,000 – 10,000"; free text stays as typed. */
export const formatBudget = (budget) => {
  if (budget === null || budget === undefined || String(budget).trim() === '') return null;
  const text = String(budget).trim();
  const numbers = text.match(/\d[\d,]*(\.\d+)?/g);
  if (!numbers) return text;
  const values = numbers.map((n) => Number(n.replace(/,/g, ''))).filter(Number.isFinite);
  const rest = text.replace(/\d[\d,]*(\.\d+)?/g, '').replace(/\$|GHS|GH₵|USD|cedis?/gi, '').replace(/[-–\s]/g, '');
  if (rest.length > 0 || values.length === 0 || values.length > 2) return text.replace(/\$/g, 'GHS ');
  return values.length === 1 ? `GHS ${nf(values[0])}` : `GHS ${nf(values[0])} – ${nf(values[1])}`;
};

const ACRONYMS = { ai: 'AI', ui: 'UI', ux: 'UX', api: 'API', iot: 'IoT', erp: 'ERP', crm: 'CRM' };
export const pretty = (s) => String(s || '').replace(/[-_]+/g, ' ')
  .replace(/\b\w+/g, (w) => ACRONYMS[w.toLowerCase()] || w.charAt(0).toUpperCase() + w.slice(1));

export const initialsOf = (name) =>
  String(name || '?').trim().split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || '?';

export const requestStats = (requests = []) => {
  const stats = { total: requests.length, pending: 0, approved: 0, rejected: 0, packages: {} };
  Object.keys(PACKAGES).forEach((k) => { stats.packages[k] = 0; });
  let oldestPending = null;
  requests.forEach((r) => {
    if (stats[r.status] !== undefined && r.status !== 'total') stats[r.status] += 1;
    if (stats.packages[r.packageType] !== undefined) stats.packages[r.packageType] += 1;
    if (r.status === 'pending' && r.createdAt && (!oldestPending || new Date(r.createdAt) < new Date(oldestPending.createdAt))) {
      oldestPending = r;
    }
  });
  stats.oldestPending = oldestPending;
  return stats;
};

/** How long ago, in short words: "just now", "5 min", "3 h", "2 days", "3 weeks". */
export const ageText = (date, now = new Date()) => {
  if (!date) return null;
  const mins = Math.max(0, Math.round((now - new Date(date)) / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days} day${days === 1 ? '' : 's'}`;
  const weeks = Math.round(days / 7);
  if (weeks < 9) return `${weeks} weeks`;
  return `${Math.round(days / 30)} months`;
};

/** "Today, 03:18" / "Yesterday, 21:04" / "12 Dec 2026" */
export const submittedText = (date, now = new Date()) => {
  if (!date) return '—';
  const d = new Date(date);
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(now) - startOf(d)) / 86400000);
  if (diff === 0) return `Today, ${time}`;
  if (diff === 1) return `Yesterday, ${time}`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const norm = (s) => String(s || '').toLowerCase().trim();

/**
 * Payments that belong to a project request. Payment rows don't carry the request id yet
 * (CARRY-FORWARD C-072), so match on project payments with the same title and, when both
 * sides have one, the same email. Newest first.
 */
export const paymentsForRequest = (payments = [], request) => {
  if (!request) return [];
  return payments
    .filter((p) => (p.paymentType ? p.paymentType === 'project' : true))
    .filter((p) => norm(p.projectTitle) && norm(p.projectTitle) === norm(request.projectTitle))
    .filter((p) => !(norm(p.studentEmail) && norm(request.email)) || norm(p.studentEmail) === norm(request.email))
    .sort((a, b) => new Date(b.paidAt || b.createdAt || 0) - new Date(a.paidAt || a.createdAt || 0));
};

/** The payment to show first: newest completed one, else the newest of any status. */
export const mainPayment = (payments = []) => payments.find((p) => p.status === 'completed') || payments[0] || null;

export const projectStats = (projects = []) => {
  const withProgress = projects.filter((p) => Number.isFinite(Number(p.progress)) && p.progress !== null);
  return {
    total: projects.length,
    published: projects.filter((p) => p.status === 'published').length,
    draft: projects.filter((p) => p.status === 'draft').length,
    archived: projects.filter((p) => p.status === 'archived').length,
    featured: projects.filter((p) => p.featured).length,
    avgProgress: withProgress.length
      ? Math.round(withProgress.reduce((sum, p) => sum + Number(p.progress), 0) / withProgress.length)
      : null,
  };
};

export const categoriesOf = (projects = []) =>
  [...new Set(projects.map((p) => p.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
