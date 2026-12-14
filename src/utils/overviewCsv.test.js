import { describe, it, expect } from 'vitest';
import { overviewToCsvRows, toCsv } from './overviewCsv';

const sample = {
  generatedAt: '2026-12-14T12:00:00.000Z',
  revenue: { total: 100, thisMonth: 50, lastMonth: 25, training: 80, projects: 20 },
  payments: { total: 3, completed: 2, pending: 1, failed: 0, refunded: 0, successRate: 100 },
  training: { totalCourses: 2, activeCourses: 1, applications: 5, applicationsThisMonth: 1, pending: 2, approved: 2, rejected: 1, topCourses: [{ id: 'c1', title: 'Python, "Basics"', applications: 3, approved: 2 }] },
  jobs: { active: 1, closed: 0, applications: 2, pending: 1, approved: 1, rejected: 0 },
  projects: { published: 4, requests: 1, requestsPending: 1, requestsApproved: 0 },
  partnerships: { activePartners: 2, applications: 3, pending: 1, approved: 2 },
  staff: { total: 3, superAdmins: 1, admins: 2 },
};

describe('overview CSV', () => {
  it('lists the real figures with a header row', () => {
    const rows = overviewToCsvRows(sample);
    expect(rows[0]).toEqual(['Section', 'Figure', 'Value']);
    expect(rows).toContainEqual(['Revenue (GHS)', 'This month', 50]);
    expect(rows).toContainEqual(['Top course applications', 'Python, "Basics"', 3]);
  });

  it('quotes commas and quotes, and neutralises formulas', () => {
    const csv = toCsv([['a,b', 'say "hi"', '=SUM(A1)']]);
    expect(csv).toBe('"a,b","say ""hi""",\'=SUM(A1)');
  });
});
