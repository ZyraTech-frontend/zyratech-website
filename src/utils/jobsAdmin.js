/**
 * Helpers for the admin Jobs screens (C-077). Pure functions, tested in jobsAdmin.test.js.
 */
const TYPES = {
  'full-time': 'Full-time', fulltime: 'Full-time', 'part-time': 'Part-time', parttime: 'Part-time',
  contract: 'Contract', internship: 'Internship', intern: 'Internship', 'national service': 'National service',
  'national-service': 'National service', nss: 'National service', remote: 'Remote',
};

/** "full-time" / "Full-time" / "FULL_TIME" → "Full-time"; unknown values are capitalised. */
export const jobTypeLabel = (type) => {
  if (!type) return 'Job';
  const key = String(type).toLowerCase().replace(/_/g, '-').trim();
  return TYPES[key] || TYPES[key.replace(/-/g, ' ')] || String(type).replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
};

const LEVELS = { entry: 'Entry level', junior: 'Junior', mid: 'Mid level', senior: 'Senior', lead: 'Lead' };
export const jobLevelLabel = (level) => (level ? LEVELS[String(level).toLowerCase()] || level : null);

/** Admin job rows come straight from the API: add the shapes the screens need. */
export const normalizeJob = (job = {}) => ({
  ...job,
  typeLabel: jobTypeLabel(job.type),
  locations: Array.isArray(job.locations) && job.locations.length ? job.locations : job.location ? [job.location] : [],
  requirements: job.requirements || job.qualifications || [],
  responsibilities: job.responsibilities || [],
  benefits: job.benefits || job.perks || [],
  status: job.status || 'draft',
  // What people see: an open job whose deadline has passed takes no applications (C-106)
  shownStatus: job.status === 'active' && job.isExpired ? 'expired' : job.status || 'draft',
});

/** Applications from GET /admin/job-applications (one job) with the job attached. */
export const normalizeApplication = (app = {}, job = null) => {
  const name = [app.firstName, app.lastName].filter((x) => x && x !== 'N/A').join(' ').trim();
  return {
    ...app,
    jobId: app.jobId || job?.id || null,
    jobTitle: app.jobTitle || job?.title || 'Job',
    jobType: job ? jobTypeLabel(job.type) : null,
    name: name || app.email || 'Applicant',
    // The API sends the date as `submittedAt` (C-077: the old list read a field that never existed).
    appliedAt: app.submittedAt || app.createdAt || null,
    status: app.status || 'pending',
  };
};

export const appStats = (apps = []) => ({
  total: apps.length,
  pending: apps.filter((a) => a.status === 'pending').length,
  approved: apps.filter((a) => a.status === 'approved').length,
  rejected: apps.filter((a) => a.status === 'rejected').length,
  unassigned: apps.filter((a) => !a.assignedToId).length,
});

/** { [jobId]: { total, pending } } */
export const countsByJob = (apps = []) => apps.reduce((acc, a) => {
  if (!a.jobId) return acc;
  const c = acc[a.jobId] || { total: 0, pending: 0 };
  c.total += 1;
  if (a.status === 'pending') c.pending += 1;
  acc[a.jobId] = c;
  return acc;
}, {});

/** "3 years", "1 month", "8 months" from a number of months (the form asks for months). */
export const experienceText = (months) => {
  const n = Number(months);
  if (!Number.isFinite(n) || n < 0) return null;
  if (n === 0) return 'No experience yet';
  if (n < 12) return `${n} month${n === 1 ? '' : 's'}`;
  const y = Math.floor(n / 12);
  const m = n % 12;
  return `${y} year${y === 1 ? '' : 's'}${m ? ` ${m} month${m === 1 ? '' : 's'}` : ''}`;
};
