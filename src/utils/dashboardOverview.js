/**
 * Admin dashboard overview helpers - pure functions, real data only (no made-up numbers).
 */

const toNumber = (v) => {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

/** "GHS 148,327.31" */
export const formatGHS = (value, { decimals = 2 } = {}) =>
  `GHS ${toNumber(value).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;

/** Short money for chart labels: 950 -> "950", 81_300 -> "81.3k", 1_200_000 -> "1.2m". */
export const compactAmount = (value) => {
  const n = toNumber(value);
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
  if (abs >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return `${Math.round(n)}`;
};

/** Splits money into the whole part and the decimals, so the decimals can be shown lighter. */
export const splitMoney = (value) => {
  const [whole, cents] = toNumber(value)
    .toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .split('.');
  return { whole, cents: `.${cents}` };
};

/** The analytics trend (12 months, oldest first) cut to the last `months` entries. */
export const trendWindow = (trend, months) => {
  const list = Array.isArray(trend) ? trend : [];
  return list.slice(Math.max(0, list.length - months)).map((item) => ({
    label: item.month || '',
    year: item.year,
    amount: toNumber(item.amount),
  }));
};

/** This month against last month, from the trend. pct is null when last month had no revenue. */
export const monthOverMonth = (trend) => {
  const list = Array.isArray(trend) ? trend : [];
  const thisMonth = toNumber(list[list.length - 1]?.amount);
  const lastMonth = toNumber(list[list.length - 2]?.amount);
  const pct = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : null;
  return { thisMonth, lastMonth, pct };
};

/** Share of each revenue source, in percent (0 when there is no revenue). */
export const sourceShares = ({ training = 0, projects = 0 } = {}) => {
  const t = toNumber(training);
  const p = toNumber(projects);
  const total = t + p;
  return {
    total,
    training: { amount: t, pct: total > 0 ? (t / total) * 100 : 0 },
    projects: { amount: p, pct: total > 0 ? (p / total) * 100 : 0 },
  };
};

const PAID = ['completed', 'success', 'paid'];

/** Plain status for a payment: label + tone used for the coloured dot. */
export const paymentStatus = (status) => {
  const s = String(status || '').toLowerCase();
  if (PAID.includes(s)) return { label: 'Paid', tone: 'green' };
  if (s === 'pending') return { label: 'Pending', tone: 'amber' };
  if (s === 'refunded') return { label: 'Refunded', tone: 'gray' };
  if (s === 'refunding') return { label: 'Refunding', tone: 'amber' };
  if (s === 'failed') return { label: 'Failed', tone: 'red' };
  return { label: s ? s[0].toUpperCase() + s.slice(1) : 'Unknown', tone: 'gray' };
};

/** Newest payments first, shaped for the dashboard table. */
export const recentPayments = (transactions, limit = 6) =>
  (Array.isArray(transactions) ? transactions : [])
    .map((t) => ({
      reference: t.reference,
      name: t.studentName || t.userName || t.payerName || 'Unknown',
      item: t.courseTitle || t.projectTitle || (t.paymentType === 'project' ? 'Project' : 'Training'),
      type: t.paymentType === 'project' ? 'project' : 'training',
      amount: toNumber(t.amount),
      status: t.status,
      date: t.paidAt || t.createdAt || null,
    }))
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, limit);

/**
 * What needs an admin's attention, only the items this admin may open and only when the count is above 0.
 * `can` is useAdminAccess().can.
 */
export const attentionItems = (stats = {}, can = () => true) =>
  [
    { key: 'enrollments', can: 'enrollments', label: 'Course applications to review', count: stats.enrollments?.pending, path: '/admin/course-applications' },
    { key: 'jobApps', can: 'job_applications', label: 'Job applications to review', count: stats.pendingApplications, path: '/admin/jobs' },
    { key: 'inquiries', can: 'messages', label: 'Unread contact messages', count: stats.unreadInquiries, path: '/admin/contact-inquiries' },
    { key: 'projects', can: 'projects', label: 'New project requests', count: stats.pendingProjectRequests, path: '/admin/project-requests' },
    { key: 'partnerships', can: 'partnerships', label: 'Partnership requests', count: stats.pendingPartnerships, path: '/admin/partnerships' },
    { key: 'payments', can: 'transactions', label: 'Payments not finished', count: stats.pendingPayments, path: '/admin/payments' },
    { key: 'kyc', can: 'super', label: 'Admins without KYC', count: stats.pendingKYC, path: '/admin/users' },
  ]
    .filter((item) => can(item.can) && toNumber(item.count) > 0)
    .map(({ can: _key, ...item }) => ({ ...item, count: toNumber(item.count) }));

/** "Good morning" / "Good afternoon" / "Good evening" */
export const greetingFor = (date = new Date()) => {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};
