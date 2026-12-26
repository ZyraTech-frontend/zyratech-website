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
    { key: 'refunds', can: 'transactions', label: 'Refunds to send', count: stats.refundsDue, path: '/admin/payments?status=refund_due' },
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

/* ---------- team dashboards (real pictures and counts from the team's own content) ---------- */

/** A public picture link for a record, or null. Private documents (private://) are never shown. */
export const imageOf = (x) => {
  const url = x && (x.coverImageUrl || x.image || x.coverImage || x.imageUrl || x.thumbnailUrl || x.featuredImage);
  return typeof url === 'string' && /^https?:\/\//i.test(url.trim()) ? url.trim() : null;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** How many items fall in each of the last `months` months (oldest first). `dateOf` picks the date. */
export const monthlyCounts = (items, dateOf = (x) => x.createdAt, months = 6, now = new Date()) => {
  const out = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({ label: MONTHS[d.getMonth()], year: d.getFullYear(), month: d.getMonth(), count: 0 });
  }
  (Array.isArray(items) ? items : []).forEach((x) => {
    const raw = dateOf(x);
    if (!raw) return;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return;
    const slot = out.find((m) => m.year === d.getFullYear() && m.month === d.getMonth());
    if (slot) slot.count += 1;
  });
  return out.map(({ month: _m, ...m }) => m);
};

/** Most common labels, e.g. the courses with the most applications. */
export const topBy = (items, labelOf, n = 5) => {
  const counts = new Map();
  (Array.isArray(items) ? items : []).forEach((x) => {
    const label = labelOf(x);
    if (label) counts.set(label, (counts.get(label) || 0) + 1);
  });
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, n);
};

/**
 * Same ranking as topBy, but over counts the server already aggregated (C-098 follow-up) instead
 * of raw rows - e.g. a /trends endpoint's `byCourse`/`byJob` array. `labelOf` reads the label off
 * each `{ ..., count }` entry; entries sharing a label (e.g. two courses with the same title) are
 * summed before ranking, matching topBy's behavior on the raw-row version.
 */
export const rankByCount = (entries, labelOf, n = 5) => {
  const counts = new Map();
  (Array.isArray(entries) ? entries : []).forEach((x) => {
    const label = labelOf(x);
    if (label) counts.set(label, (counts.get(label) || 0) + (x?.count || 0));
  });
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, n);
};

/** Whole days from today to a date (negative when past), or null. */
export const daysUntil = (date, now = new Date()) => {
  if (!date) return null;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((end - start) / 86400000);
};

/** Plain words for a deadline: "Closes today", "Closes in 7 days", "Closed". */
export const deadlineText = (date, now = new Date()) => {
  const days = daysUntil(date, now);
  if (days === null) return 'No deadline set';
  if (days < 0) return 'Closed';
  if (days === 0) return 'Closes today';
  if (days === 1) return 'Closes tomorrow';
  return `Closes in ${days} days`;
};

/** Project requests by stage. */
export const requestStages = (items) => {
  const list = Array.isArray(items) ? items : [];
  const s = (x) => String(x?.status || '').toLowerCase();
  return [
    { key: 'new', label: 'New', count: list.filter((x) => ['pending', 'new'].includes(s(x))).length },
    { key: 'progress', label: 'In progress', count: list.filter((x) => ['reviewing', 'in_review', 'in_progress', 'approved', 'accepted'].includes(s(x))).length },
    { key: 'closed', label: 'Done or closed', count: list.filter((x) => ['completed', 'rejected', 'declined', 'closed', 'cancelled'].includes(s(x))).length },
  ];
};

/**
 * Project requests by stage, from the server's status counts (C-098 follow-up: a /trends
 * endpoint's `byStatus` array, `[{ status, count }]`) instead of the raw request rows. Same
 * buckets and status-name mapping as requestStages.
 */
export const requestStagesFromCounts = (byStatus) => {
  const list = Array.isArray(byStatus) ? byStatus : [];
  const s = (x) => String(x?.status || '').toLowerCase();
  const sum = (keys) => list.filter((x) => keys.includes(s(x))).reduce((total, x) => total + (x?.count || 0), 0);
  return [
    { key: 'new', label: 'New', count: sum(['pending', 'new']) },
    { key: 'progress', label: 'In progress', count: sum(['reviewing', 'in_review', 'in_progress', 'approved', 'accepted']) },
    { key: 'closed', label: 'Done or closed', count: sum(['completed', 'rejected', 'declined', 'closed', 'cancelled']) },
  ];
};

/** The team name to show for an admin: their department if set, else the matching access preset. */
export const teamLabel = (user, presets = []) => {
  const dept = String(user?.department || '').trim();
  if (dept) return dept.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const mine = [...(user?.permissions || [])].sort().join(',');
  const match = presets.find((p) => [...p.keys].sort().join(',') === mine);
  return match ? match.label : null;
};
