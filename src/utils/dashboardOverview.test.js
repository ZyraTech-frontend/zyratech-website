import { describe, it, expect } from 'vitest';
import {
  formatGHS, compactAmount, splitMoney, trendWindow, monthOverMonth, sourceShares,
  paymentStatus, recentPayments, attentionItems, greetingFor,
  imageOf, monthlyCounts, topBy, daysUntil, deadlineText, requestStages, teamLabel,
} from './dashboardOverview';

describe('dashboardOverview helpers', () => {
  it('formats money', () => {
    expect(formatGHS(148327.31)).toBe('GHS 148,327.31');
    expect(formatGHS('12')).toBe('GHS 12.00');
    expect(formatGHS(undefined)).toBe('GHS 0.00');
    expect(splitMoney(78989.09)).toEqual({ whole: '78,989', cents: '.09' });
    expect(compactAmount(950)).toBe('950');
    expect(compactAmount(81300)).toBe('81.3k');
    expect(compactAmount(2000)).toBe('2k');
    expect(compactAmount(1200000)).toBe('1.2m');
  });

  it('cuts the trend and compares months', () => {
    const trend = [
      { month: 'Oct', year: 2026, amount: 100 },
      { month: 'Nov', year: 2026, amount: '200' },
      { month: 'Dec', year: 2026, amount: 300 },
    ];
    expect(trendWindow(trend, 2)).toEqual([
      { label: 'Nov', year: 2026, amount: 200 },
      { label: 'Dec', year: 2026, amount: 300 },
    ]);
    expect(trendWindow(null, 6)).toEqual([]);
    expect(monthOverMonth(trend)).toEqual({ thisMonth: 300, lastMonth: 200, pct: 50 });
    expect(monthOverMonth([{ amount: 0 }, { amount: 50 }]).pct).toBeNull();
  });

  it('splits revenue by source', () => {
    const s = sourceShares({ training: 25, projects: 75 });
    expect(s.total).toBe(100);
    expect(s.projects.pct).toBe(75);
    expect(sourceShares({}).training.pct).toBe(0);
  });

  it('describes payment status in plain words', () => {
    expect(paymentStatus('completed')).toEqual({ label: 'Paid', tone: 'green' });
    expect(paymentStatus('pending').tone).toBe('amber');
    expect(paymentStatus('failed').tone).toBe('red');
    expect(paymentStatus('').label).toBe('Unknown');
  });

  it('lists newest payments first', () => {
    const rows = recentPayments([
      { reference: 'A', studentName: 'Yaw Test', courseTitle: 'Web', amount: '10', status: 'completed', paidAt: '2026-01-02' },
      { reference: 'B', studentName: 'Ama Test', projectTitle: 'Site', paymentType: 'project', amount: 20, status: 'pending', createdAt: '2026-02-01' },
    ], 5);
    expect(rows.map((r) => r.reference)).toEqual(['B', 'A']);
    expect(rows[0]).toMatchObject({ name: 'Ama Test', item: 'Site', type: 'project', amount: 20 });
    expect(recentPayments(undefined)).toEqual([]);
  });

  it('shows only allowed attention items with a count', () => {
    const stats = { enrollments: { pending: 3 }, unreadInquiries: 0, pendingKYC: 2, pendingPayments: 1 };
    const all = attentionItems(stats, () => true).map((i) => i.key);
    expect(all).toEqual(['enrollments', 'payments', 'kyc']);
    const limited = attentionItems(stats, (k) => k === 'enrollments').map((i) => i.key);
    expect(limited).toEqual(['enrollments']);
  });

  it('greets by time of day', () => {
    expect(greetingFor(new Date(2026, 0, 1, 9))).toBe('Good morning');
    expect(greetingFor(new Date(2026, 0, 1, 14))).toBe('Good afternoon');
    expect(greetingFor(new Date(2026, 0, 1, 20))).toBe('Good evening');
  });
});


describe('team dashboard helpers', () => {
  const now = new Date(2026, 11, 17, 12);

  it('takes only public picture links', () => {
    expect(imageOf({ coverImageUrl: 'https://cdn.test/a.jpg' })).toBe('https://cdn.test/a.jpg');
    expect(imageOf({ image: 'https://cdn.test/c.png' })).toBe('https://cdn.test/c.png');
    expect(imageOf({ coverImageUrl: 'private://bucket/cv.pdf' })).toBeNull();
    expect(imageOf({})).toBeNull();
  });

  it('counts per month, oldest first', () => {
    const rows = monthlyCounts([
      { createdAt: '2026-12-02' }, { createdAt: '2026-12-10' }, { createdAt: '2026-11-01' }, { createdAt: '2025-01-01' }, { createdAt: null },
    ], (x) => x.createdAt, 3, now);
    expect(rows).toEqual([
      { label: 'Oct', year: 2026, count: 0 },
      { label: 'Nov', year: 2026, count: 1 },
      { label: 'Dec', year: 2026, count: 2 },
    ]);
  });

  it('ranks the most common labels', () => {
    const items = [{ c: 'Web' }, { c: 'Data' }, { c: 'Web' }, { c: null }];
    expect(topBy(items, (x) => x.c)).toEqual([{ label: 'Web', count: 2 }, { label: 'Data', count: 1 }]);
  });

  it('describes deadlines in plain words', () => {
    expect(daysUntil('2026-12-24', now)).toBe(7);
    expect(deadlineText('2026-12-24', now)).toBe('Closes in 7 days');
    expect(deadlineText('2026-12-17', now)).toBe('Closes today');
    expect(deadlineText('2026-12-01', now)).toBe('Closed');
    expect(deadlineText(null, now)).toBe('No deadline set');
  });

  it('splits project requests by stage', () => {
    const s = requestStages([{ status: 'pending' }, { status: 'approved' }, { status: 'rejected' }, { status: 'pending' }]);
    expect(s.map((x) => x.count)).toEqual([2, 1, 1]);
  });

  it('names the team from the department or the preset', () => {
    const presets = [{ label: 'Media', keys: ['content', 'blog_articles', 'gallery'] }];
    expect(teamLabel({ department: 'software_engineering' }, presets)).toBe('Software Engineering');
    expect(teamLabel({ permissions: ['gallery', 'content', 'blog_articles'] }, presets)).toBe('Media');
    expect(teamLabel({ permissions: ['jobs'] }, presets)).toBeNull();
  });
});
