import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../services/analyticsService', () => ({
  default: {
    getOverview: vi.fn().mockResolvedValue({
      generatedAt: '2026-12-14T12:00:00.000Z',
      revenue: { total: 1000, thisMonth: 200, lastMonth: 100, training: 900, projects: 100 },
      payments: { total: 10, completed: 8, pending: 1, failed: 1, refunded: 0, successRate: 88.89 },
      training: { totalCourses: 5, activeCourses: 4, applications: 25, applicationsThisMonth: 3, pending: 1, approved: 1, rejected: 8, topCourses: [{ id: 'c1', title: 'Python Full Course', applications: 7, approved: 1 }] },
      jobs: { active: 2, closed: 1, applications: 6, pending: 4, approved: 1, rejected: 1 },
      projects: { published: 3, requests: 2, requestsPending: 1, requestsApproved: 1 },
      partnerships: { activePartners: 2, applications: 4, pending: 2, approved: 2 },
      staff: { total: 5, superAdmins: 1, admins: 4 },
    }),
  },
}));

import AnalyticsPage from './AnalyticsPage';

describe('AnalyticsPage (C-024)', () => {
  it('shows real figures from the overview', async () => {
    render(<AnalyticsPage />);
    expect(await screen.findByText('Python Full Course')).toBeTruthy();
    expect(screen.getByText('88.89%')).toBeTruthy();
    expect(screen.getByText('+100% vs last month')).toBeTruthy();
    expect(screen.queryByText(/Nigeria|System Health/i)).toBeNull();
  });
});
