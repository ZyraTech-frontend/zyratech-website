import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const mock = vi.hoisted(() => ({ overview: null, fail: false, website: { configured: false, reason: 'The GA4 key is not set yet.' } }));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../services/analyticsService', () => ({
  default: {
    getOverview: () => (mock.fail ? Promise.reject(new Error('down')) : Promise.resolve(mock.overview)),
    getWebsite: () => Promise.resolve(mock.website),
  },
}));

import WebsiteAnalyticsPage from './WebsiteAnalyticsPage';
import UserJourneysPage from './UserJourneysPage';
import AbandonedFormsPage from './AbandonedFormsPage';
import ReportsPage from '../reports/ReportsPage';

const wrap = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('Insights screens (C-087)', () => {
  beforeEach(() => {
    mock.fail = false;
    mock.website = { configured: false, reason: 'The GA4 key is not set yet.' };
    mock.overview = {
      generatedAt: '2026-12-18T16:00:00Z',
      revenue: { total: 1000, training: 600, projects: 400, thisMonth: 300, lastMonth: 200 },
      training: { applications: 26, applicationsThisMonth: 1, pending: 6, approved: 7, rejected: 13 },
      jobs: { pending: 9, approved: 0, rejected: 0 },
      projects: { requestsPending: 47, requestsApproved: 3 },
      partnerships: { pending: 6, approved: 4, activePartners: 7 },
    };
  });

  it('every sample screen says its numbers are examples', async () => {
    for (const Page of [WebsiteAnalyticsPage, UserJourneysPage, AbandonedFormsPage]) {
      const { unmount } = wrap(<Page />);
      // eslint-disable-next-line no-await-in-loop
      expect((await screen.findByRole('note')).textContent).toMatch(/example/i);
      unmount();
    }
  });

  it('analytics: search filters the page list; no Export CSV button', async () => {
    wrap(<WebsiteAnalyticsPage />);
    await screen.findByRole('note');
    expect(screen.queryByText(/Export CSV/i)).toBeNull();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'blog' } });
    const table = screen.getByRole('table');
    expect(within(table).getByText('Blog')).toBeTruthy();
    expect(within(table).queryByText('Contact us')).toBeNull();
  });

  it('journeys: outcome tab filters and a journey shows its path', async () => {
    wrap(<UserJourneysPage />);
    await screen.findByRole('note');
    fireEvent.click(screen.getByRole('tab', { name: /Signed up/ }));
    expect(screen.queryByText('Visitor 67890')).toBeNull();
    fireEvent.click(screen.getByText('yaw.test@example.com'));
    expect(screen.getByText('Payment success')).toBeTruthy();
  });

  it('website analytics: a real GA4 report replaces the sample banner and table', async () => {
    mock.website = {
      configured: true,
      totals: { users: 120, sessions: 150, pageViews: 400, engagementRate: 62.5 },
      daily: [{ date: '20261217', users: 50, sessions: 60 }, { date: '20261218', users: 70, sessions: 90 }],
      topPages: [{ path: '/training', views: 220 }, { path: '/', views: 180 }],
      sources: [{ source: 'Direct', sessions: 90 }, { source: 'Organic search', sessions: 60 }],
      devices: [{ device: 'Desktop', users: 80 }, { device: 'Mobile', users: 40 }],
      countries: [{ country: 'Ghana', users: 100 }, { country: 'Nigeria', users: 20 }],
      funnel: [
        { key: 'visit', label: 'Visited the website', users: 120 },
        { key: 'course', label: 'Viewed a course', users: 60 },
        { key: 'started', label: 'Started an application', users: 20 },
        { key: 'submitted', label: 'Submitted an application', users: 10 },
        { key: 'paid', label: 'Paid', users: 6 },
      ],
    };
    wrap(<WebsiteAnalyticsPage />);
    expect(await screen.findByText('/training')).toBeTruthy();
    expect(screen.queryByRole('note')).toBeNull();
    expect(screen.getByText('150')).toBeTruthy();
  });

  it('journeys: a real GA4 report shows a funnel instead of a per-visitor list', async () => {
    mock.website = {
      configured: true,
      totals: { users: 120, sessions: 150, pageViews: 400, engagementRate: 62.5 },
      daily: [],
      topPages: [],
      sources: [],
      devices: [],
      countries: [],
      funnel: [
        { key: 'visit', label: 'Visited the website', users: 120 },
        { key: 'course', label: 'Viewed a course', users: 60 },
        { key: 'started', label: 'Started an application', users: 20 },
        { key: 'submitted', label: 'Submitted an application', users: 10 },
        { key: 'paid', label: 'Paid', users: 6 },
      ],
    };
    wrap(<UserJourneysPage />);
    expect(await screen.findByText('Sign-up funnel')).toBeTruthy();
    expect(screen.queryByText('yaw.test@example.com')).toBeNull();
    expect(screen.queryByRole('note')).toBeNull();
  });

  it('abandoned forms: the recovery email can be previewed but not sent', () => {
    wrap(<AbandonedFormsPage />);
    fireEvent.click(screen.getByText('Yaw Test'));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByDisplayValue(/Finish your Python Full Course/)).toBeTruthy();
    expect(within(dialog).getByRole('button', { name: /Send email/ }).disabled).toBe(true);
  });

  it('reports: shows the real figures and the application split', async () => {
    wrap(<ReportsPage />);
    expect(await screen.findByText('Revenue this month')).toBeTruthy();
    expect(screen.getByText('Course applications', { selector: 'p' })).toBeTruthy();
    expect(screen.getAllByText(/6 to review/).length).toBe(2);
    expect(screen.getByText(/13 rejected/)).toBeTruthy();
  });

  it('reports: shows an error with Try again', async () => {
    mock.fail = true;
    wrap(<ReportsPage />);
    expect(await screen.findByRole('button', { name: /Try again/i })).toBeTruthy();
  });
});
