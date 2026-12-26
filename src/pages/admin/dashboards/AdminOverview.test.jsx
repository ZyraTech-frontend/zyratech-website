import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const access = { can: () => true, canPath: () => true, isSuper: true };
vi.mock('react-redux', async () => (await import('../../../test/reduxStub')).default(() => ({ auth: { user: { id: 'u1', firstName: 'Yaw' } } })));
vi.mock('../../../hooks/useAdminAccess', () => ({ useAdminAccess: () => access }));
vi.mock('../../../components/states/useDelayedLoading', () => ({ default: () => true, LOADING_DELAY_MS: 0, LOADING_MIN_MS: 0 }));

const getDashboardData = vi.fn();
const getAnalyticsDashboard = vi.fn();
vi.mock('../../../services/dashboardService', () => ({
  default: { getDashboardData: (...a) => getDashboardData(...a), getAnalyticsDashboard: (...a) => getAnalyticsDashboard(...a) },
}));

import AdminOverview from './AdminOverview';

const dashboard = {
  stats: {
    enrollments: { total: 12, pending: 3, approved: 5 },
    activeJobs: 2, pendingApplications: 4, totalProjectRequests: 7, pendingProjectRequests: 1,
    totalPartnerships: 6, pendingPartnerships: 0, unreadInquiries: 0, pendingPayments: 0, pendingKYC: 0,
  },
  recentPayments: [
    { reference: 'ZT-1', studentName: 'Yaw Test', courseTitle: 'Web Basics', amount: 250, status: 'completed', paidAt: '2026-12-10T10:00:00Z' },
  ],
  recentActivity: [],
  refundData: { totalRefundAmount: 0, totalRefunds: 0, pendingRefunds: 0 },
};
const analytics = {
  totalRevenue: 148327.31,
  monthlyTrend: [{ month: 'Nov', year: 2026, amount: 1000 }, { month: 'Dec', year: 2026, amount: 1500 }],
  revenueBySource: { training: 1000, projects: 1500 },
  metrics: { successfulPayments: 8 },
};

const renderPage = () => render(<MemoryRouter><AdminOverview /></MemoryRouter>);

describe('AdminOverview dashboard', () => {
  beforeEach(() => {
    access.can = () => true;
    access.isSuper = true;
    getDashboardData.mockReset().mockResolvedValue(dashboard);
    getAnalyticsDashboard.mockReset().mockResolvedValue(analytics);
  });

  it('shows real figures, no made-up cards', async () => {
    renderPage();
    expect(await screen.findByText('Total revenue')).toBeTruthy();
    expect(screen.getByText('148,327')).toBeTruthy();
    expect(screen.getByText('+50.0%')).toBeTruthy();
    expect(screen.getByText('Yaw Test')).toBeTruthy();
    expect(screen.getByText('Course applications to review')).toBeTruthy();
    expect(screen.queryByText(/Website Traffic|Active Projects|System Health/i)).toBeNull();
  });

  it('shows the error state with Try again when the data cannot load', async () => {
    getDashboardData.mockRejectedValue(Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }));
    renderPage();
    expect(await screen.findByText('Try again')).toBeTruthy();
  });

  it('hides money for admins without payment access', async () => {
    access.can = (k) => k === 'enrollments';
    access.isSuper = false;
    access.canPath = (p) => p === '/admin/course-applications' || p === '/admin/dashboard';
    renderPage();
    expect((await screen.findAllByText('Course applications')).length).toBeGreaterThan(0);
    expect(screen.getByText('Your pages')).toBeTruthy();
    expect(screen.queryByText('Total revenue')).toBeNull();
    expect(getAnalyticsDashboard).not.toHaveBeenCalled();
  });

  it('says when revenue figures could not load instead of showing zero', async () => {
    getAnalyticsDashboard.mockResolvedValue({ failed: true, monthlyTrend: [] });
    renderPage();
    expect((await screen.findAllByText(/Couldn't load these figures/)).length).toBeGreaterThan(0);
  });
});
