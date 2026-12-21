// CSV of the analytics overview (Reports page download). Counts and money only, no personal data.

export const overviewToCsvRows = (d) => [
  ['Section', 'Figure', 'Value'],
  ['Revenue (GHS)', 'All time', d.revenue.total],
  ['Revenue (GHS)', 'This month', d.revenue.thisMonth],
  ['Revenue (GHS)', 'Last month', d.revenue.lastMonth],
  ['Revenue (GHS)', 'Training', d.revenue.training],
  ['Revenue (GHS)', 'Projects', d.revenue.projects],
  ['Payments', 'All', d.payments.total],
  ['Payments', 'Completed', d.payments.completed],
  ['Payments', 'Pending', d.payments.pending],
  ['Payments', 'Failed', d.payments.failed],
  ['Payments', 'Refunded or refunding', d.payments.refunded],
  ['Payments', 'Success rate (%)', d.payments.successRate],
  ['Training', 'Active courses', d.training.activeCourses],
  ['Training', 'All courses', d.training.totalCourses],
  ['Training', 'Applications', d.training.applications],
  ['Training', 'Applications this month', d.training.applicationsThisMonth],
  ['Training', 'Pending', d.training.pending],
  ['Training', 'Approved', d.training.approved],
  ['Training', 'Rejected', d.training.rejected],
  ...d.training.topCourses.map((c) => ['Top course applications', c.title, c.applications]),
  ['Jobs', 'Active listings', d.jobs.active],
  ['Jobs', 'Applications', d.jobs.applications],
  ['Projects', 'Published', d.projects.published],
  ['Projects', 'Requests', d.projects.requests],
  ['Partnerships', 'Active partners', d.partnerships.activePartners],
  ['Partnerships', 'Applications', d.partnerships.applications],
  ['Staff', 'Active accounts', d.staff.total],
  ['Generated', 'At', d.generatedAt],
];

const cell = (v) => {
  let s = String(v ?? '');
  // Neutralise spreadsheet formulas (CSV injection) and quote when needed
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCsv = (rows) => rows.map((r) => r.map(cell).join(',')).join('\n');
