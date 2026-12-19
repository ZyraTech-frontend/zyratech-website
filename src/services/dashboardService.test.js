/**
 * Covers the C-098 fix: several dashboard list calls were shrunk from limit:1000 to a small
 * preview page, so this guards that every count field still comes from the server's
 * pagination.total (and, for partnerships, two small status-filtered probes) rather than
 * silently going back to counting the now-truncated preview array.
 */
import { describe, expect, it, vi } from 'vitest';

vi.mock('./api', () => ({ default: { get: vi.fn() } }));

import api from './api';
import dashboardService from './dashboardService';

const page = (items, total) => ({ data: { success: true, data: { data: items, pagination: { total, limit: items.length, page: 1 } } } });

const mkRow = (id, status, daysAgo = 0) => ({
  id,
  status,
  createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
});

describe('dashboardService.getDashboardData', () => {
  it('reads counts from pagination.total, not from the truncated preview arrays', async () => {
    // Pretend these entities each have far more rows than the new small preview page returns.
    const usersPreview = Array.from({ length: 20 }, (_, i) => mkRow(`u${i}`, 'not_submitted', i));
    const activeJobsPreview = Array.from({ length: 20 }, (_, i) => mkRow(`j${i}`, 'active', i));
    const inquiriesPreview = Array.from({ length: 20 }, (_, i) => mkRow(`c${i}`, 'new', i));
    const newsletterPreview = Array.from({ length: 20 }, (_, i) => mkRow(`n${i}`, 'subscribed', i));
    const partnershipsPreview = Array.from({ length: 20 }, (_, i) => mkRow(`p${i}`, 'pending', i));

    api.get.mockImplementation((url, { params } = {}) => {
      if (url === '/admin/users') return Promise.resolve(page(usersPreview, 137));
      if (url === '/admin/job-applications') return Promise.resolve(page([], 0));
      if (url === '/admin/jobs') return Promise.resolve(page(activeJobsPreview, 64));
      if (url === '/admin/contact-inquiries') return Promise.resolve(page(inquiriesPreview, 95));
      if (url === '/admin/transactions') return Promise.resolve(page([], 0));
      if (url === '/admin/enrollments') return Promise.resolve(page([], 0));
      if (url === '/admin/project-requests') return Promise.resolve(page([], 0));
      if (url === '/admin/newsletter/') return Promise.resolve(page(newsletterPreview, 412));
      if (url === '/admin/partnerships') {
        if (params?.status === 'pending') return Promise.resolve(page([], 33));
        if (params?.status === 'approved') return Promise.resolve(page([], 58));
        return Promise.resolve(page(partnershipsPreview, 210));
      }
      if (url === '/admin/training-courses') return Promise.resolve(page([], 0));
      if (url === '/admin/blog/articles') return Promise.resolve(page([], 0));
      if (url === '/admin/gallery/albums') return Promise.resolve(page([], 0));
      if (url === '/admin/projects') return Promise.resolve(page([], 0));
      return Promise.reject(new Error(`unexpected url ${url}`));
    });

    const result = await dashboardService.getDashboardData(null);

    // Each of these would read 20 (the preview page size) if the fix regressed back to
    // counting array length instead of the server's real total.
    expect(result.stats.pendingKYC).toBe(137);
    expect(result.stats.totalJobs).toBe(64);
    expect(result.stats.activeJobs).toBe(64);
    expect(result.stats.totalInquiries).toBe(95);
    expect(result.stats.unreadInquiries).toBe(95);
    expect(result.stats.newsletterSubscribers).toBe(412);
    expect(result.stats.totalPartnerships).toBe(210);
    expect(result.stats.pendingPartnerships).toBe(33);
    expect(result.stats.approvedPartnerships).toBe(58);

    // The pending-actions summary line should also report the real total, not the preview count.
    const kycAction = result.pendingActions.find((a) => a.category === 'KYC');
    expect(kycAction.title).toBe('KYC Not Submitted: 137 pending');
    const partnershipsAction = result.pendingActions.find((a) => a.category === 'Partnerships');
    expect(partnershipsAction.title).toBe('Partnership Applications: 33 pending');
    const inquiriesAction = result.pendingActions.find((a) => a.category === 'Contact Form');
    expect(inquiriesAction.title).toBe('Contact Inquiries: 95 new');
    const newsletterAction = result.pendingActions.find((a) => a.category === 'Newsletter');
    expect(newsletterAction.title).toBe('Newsletter Subscriptions: 412 new');

    // Asked for a small page, not the old limit:1000, for the entities fixed in C-098.
    const callParams = (url) => api.get.mock.calls.find(([u]) => u === url)[1].params;
    expect(callParams('/admin/users').limit).toBe(20);
    expect(callParams('/admin/jobs').limit).toBe(20);
    expect(callParams('/admin/contact-inquiries').limit).toBe(20);
    expect(callParams('/admin/newsletter/').limit).toBe(20);
  });
});
