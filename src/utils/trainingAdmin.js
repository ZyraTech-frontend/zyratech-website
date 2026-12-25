/** Helpers for the admin Training screens: courses and course applications (C-085). */

export const CATEGORY = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  matured: 'Matured',
  internship: 'Internship',
};
export const CATEGORY_ORDER = ['basic', 'intermediate', 'advanced', 'matured', 'internship'];

export const COURSE_STATUS = {
  active: { label: 'Live', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  draft: { label: 'Draft', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
  archived: { label: 'Closed', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
};

export const APP_STATUS = {
  pending: { label: 'To review', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  approved: { label: 'Approved', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { label: 'Rejected', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

/** What the applicant has paid (C-109). null from the API = the course has no price to pay online. */
export const PAYMENT_STATUS = {
  paid: { label: 'Paid', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  unpaid: { label: 'Not paid', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
  refunded: { label: 'Refunded', pill: 'bg-violet-50 text-violet-700', dot: 'bg-violet-400' },
};
/** Why this application can't be approved yet, or null. The API checks it too. */
export const approveBlock = (a) => (a?.paymentStatus === null
  ? "This course has no price, so nobody can pay for it. Add a price first"
  : { unpaid: "They have not paid yet, so you can't approve them", refunded: "Their payment was refunded, so you can't approve them" }[a?.paymentStatus] || null
);

export const courseStatus = (c) => (c?.status === 'published' || (c?.isPublished && !c?.status) ? 'active' : c?.status || 'draft');

/** "GHS 2,200" → 2200. Prices are stored as text. */
export const priceValue = (p) => {
  if (typeof p === 'number') return p;
  const n = parseFloat(String(p || '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export const money = (n) => `GHS ${Number(n || 0).toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

/** Price shown on a card; with a running discount (C-065) the old price is shown too. */
export const priceInfo = (c, now = Date.now()) => {
  const base = priceValue(c?.price);
  const pct = Number(c?.discountPercent) || 0;
  const ends = c?.discountEndsAt ? new Date(c.discountEndsAt).getTime() : null;
  const running = pct > 0 && pct < 100 && (!ends || ends >= now);
  if (!base) return { now: 'Free', was: null, pct: 0 };
  if (!running) return { now: money(base), was: null, pct: 0 };
  return { now: money(Math.round(base * (100 - pct)) / 100), was: money(base), pct };
};

export const courseStats = (courses) => {
  const list = courses || [];
  const byCat = Object.fromEntries(CATEGORY_ORDER.map((k) => [k, 0]));
  list.forEach((c) => { const k = String(c.category || '').toLowerCase(); if (k in byCat) byCat[k] += 1; });
  return {
    total: list.length,
    live: list.filter((c) => courseStatus(c) === 'active').length,
    drafts: list.filter((c) => courseStatus(c) === 'draft').length,
    closed: list.filter((c) => courseStatus(c) === 'archived').length,
    enrolled: list.reduce((s, c) => s + (Number(c.enrollments ?? c.enrollmentCount) || 0), 0),
    byCat,
  };
};

export const matchesCourse = (c, q) => {
  const t = String(q || '').trim().toLowerCase();
  if (!t) return true;
  return [c.title, c.shortDescription, c.description, c.instructor, c.level, c.category].some((v) => String(v || '').toLowerCase().includes(t));
};

/** One application row from GET /admin/enrollments. The date is `submittedAt`. */
export const normalizeEnrollment = (a) => ({
  ...a,
  id: a.id,
  name: a.applicantName || a.fullName || 'No name',
  email: a.emailAddress || a.email || '',
  phone: a.phoneNumber || '',
  courseTitle: a.courseTitle || a.course?.title || 'Unknown course',
  appliedAt: a.submittedAt || a.createdAt || null,
  status: a.status || 'pending',
});

export const appStats = (apps) => {
  const list = apps || [];
  return {
    total: list.length,
    pending: list.filter((a) => a.status === 'pending').length,
    approved: list.filter((a) => a.status === 'approved').length,
    rejected: list.filter((a) => a.status === 'rejected').length,
    unassigned: list.filter((a) => !a.assignedToId).length,
  };
};

/** { "Python Full Course": { total, pending } } */
export const appsByCourse = (apps) => {
  const map = {};
  (apps || []).forEach((a) => {
    const k = a.courseTitle;
    map[k] = map[k] || { total: 0, pending: 0 };
    map[k].total += 1;
    if (a.status === 'pending') map[k].pending += 1;
  });
  return map;
};

export const matchesApplication = (a, q) => {
  const t = String(q || '').trim().toLowerCase();
  if (!t) return true;
  return [a.name, a.email, a.phone, a.courseTitle, a.applicationId].some((v) => String(v || '').toLowerCase().includes(t));
};
