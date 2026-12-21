import { describe, it, expect } from 'vitest';
import { appStats, appsByCourse, courseStats, courseStatus, matchesApplication, normalizeEnrollment, priceInfo, priceValue } from './trainingAdmin';

describe('trainingAdmin', () => {
  it('reads prices stored as text and shows a running discount', () => {
    expect(priceValue('GHS 2,200.00')).toBe(2200);
    expect(priceInfo({ price: 'GHS 2,200' })).toEqual({ now: 'GHS 2,200', was: null, pct: 0 });
    expect(priceInfo({ price: 'GHS 1,000', discountPercent: 20, discountEndsAt: '2026-12-31T00:00:00Z' }, new Date('2026-12-18').getTime()))
      .toEqual({ now: 'GHS 800', was: 'GHS 1,000', pct: 20 });
    expect(priceInfo({ price: 'GHS 1,000', discountPercent: 20, discountEndsAt: '2026-12-01T00:00:00Z' }, new Date('2026-12-18').getTime()).was).toBeNull();
    expect(priceInfo({ price: '' }).now).toBe('Free');
  });

  it('counts courses by status and category', () => {
    const s = courseStats([
      { status: 'active', category: 'basic', enrollments: 2 },
      { status: 'draft', category: 'internship', enrollments: 0 },
      { status: 'archived', category: 'basic', enrollmentCount: 3 },
      { isPublished: true, category: 'advanced' },
    ]);
    expect(s).toMatchObject({ total: 4, live: 2, drafts: 1, closed: 1, enrolled: 5 });
    expect(s.byCat.basic).toBe(2);
    expect(courseStatus({ status: 'published' })).toBe('active');
  });

  it('uses submittedAt as the applied date (the old page showed N/A)', () => {
    const a = normalizeEnrollment({ id: 'a1', applicantName: 'Yaw Test', emailAddress: 'yaw.test@example.com', courseTitle: 'Python Full Course', status: 'pending', submittedAt: '2026-12-16T10:00:00Z' });
    expect(a.appliedAt).toBe('2026-12-16T10:00:00Z');
    expect(a.name).toBe('Yaw Test');
    expect(matchesApplication(a, 'python')).toBe(true);
    expect(matchesApplication(a, 'yaw.test')).toBe(true);
  });

  it('counts applications overall and per course', () => {
    const list = [
      { status: 'pending', courseTitle: 'A' }, { status: 'approved', courseTitle: 'A', assignedToId: 'u1' }, { status: 'rejected', courseTitle: 'B' },
    ];
    expect(appStats(list)).toEqual({ total: 3, pending: 1, approved: 1, rejected: 1, unassigned: 2 });
    expect(appsByCourse(list)).toEqual({ A: { total: 2, pending: 1 }, B: { total: 1, pending: 0 } });
  });
});
