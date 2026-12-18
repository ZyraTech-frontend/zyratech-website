import { describe, expect, it } from 'vitest';
import {
  ageText, categoriesOf, formatBudget, initialsOf, mainPayment, paymentsForRequest, projectStats, requestStats,
  submittedText,
} from './projectAdmin';

describe('formatBudget', () => {
  it('formats plain numbers and ranges in cedis', () => {
    expect(formatBudget('20000')).toBe('GHS 20,000');
    expect(formatBudget('$5,000 - $10,000')).toBe('GHS 5,000 – 10,000');
    expect(formatBudget('GHS 1500')).toBe('GHS 1,500');
  });
  it('keeps free text and handles empty', () => {
    expect(formatBudget('Custom quote please')).toBe('Custom quote please');
    expect(formatBudget('Above $50,000')).toBe('Above GHS 50,000');
    expect(formatBudget('')).toBeNull();
    expect(formatBudget(null)).toBeNull();
  });
});

describe('requestStats', () => {
  it('counts statuses, packages and finds the oldest pending', () => {
    const s = requestStats([
      { status: 'pending', packageType: 'enterprise', createdAt: '2026-12-10T10:00:00Z' },
      { status: 'pending', packageType: 'student-projects', createdAt: '2026-12-01T10:00:00Z' },
      { status: 'approved', packageType: 'student-projects', createdAt: '2026-11-01T10:00:00Z' },
      { status: 'rejected', packageType: 'business-projects' },
    ]);
    expect(s).toMatchObject({ total: 4, pending: 2, approved: 1, rejected: 1 });
    expect(s.packages).toEqual({ 'student-projects': 2, 'business-projects': 1, enterprise: 1 });
    expect(s.oldestPending.createdAt).toBe('2026-12-01T10:00:00Z');
  });
  it('handles no requests', () => {
    expect(requestStats([])).toMatchObject({ total: 0, pending: 0, oldestPending: null });
  });
});

describe('time text', () => {
  const now = new Date('2026-12-18T12:00:00');
  it('ageText', () => {
    expect(ageText('2026-12-18T11:55:00', now)).toBe('5 min');
    expect(ageText('2026-12-17T12:00:00', now)).toBe('1 day');
    expect(ageText('2026-11-27T12:00:00', now)).toBe('3 weeks');
    expect(ageText(null, now)).toBeNull();
  });
  it('submittedText', () => {
    expect(submittedText('2026-12-18T03:18:00', now)).toBe('Today, 03:18');
    expect(submittedText('2026-12-17T21:04:00', now)).toBe('Yesterday, 21:04');
    expect(submittedText('2026-12-02T09:00:00', now)).toBe('2 Dec 2026');
  });
});

describe('paymentsForRequest', () => {
  const request = { projectTitle: 'PubFlow', email: 'yaw.test@example.com' };
  it('matches project payments by title and email, newest first', () => {
    const list = paymentsForRequest([
      { reference: 'A', paymentType: 'project', projectTitle: 'pubflow ', studentEmail: 'yaw.test@example.com', status: 'pending', createdAt: '2026-12-01' },
      { reference: 'B', paymentType: 'project', projectTitle: 'PubFlow', studentEmail: 'yaw.test@example.com', status: 'completed', paidAt: '2026-12-10' },
      { reference: 'C', paymentType: 'project', projectTitle: 'PubFlow', studentEmail: 'ama.test@example.com', status: 'completed' },
      { reference: 'D', paymentType: 'training', courseTitle: 'PubFlow', projectTitle: null },
    ], request);
    expect(list.map((p) => p.reference)).toEqual(['B', 'A']);
    expect(mainPayment(list).reference).toBe('B');
  });
  it('returns nothing without a request', () => {
    expect(paymentsForRequest([{ projectTitle: 'X' }], null)).toEqual([]);
    expect(mainPayment([])).toBeNull();
  });
});

describe('projects', () => {
  it('projectStats uses the real statuses and skips projects without progress', () => {
    const s = projectStats([
      { status: 'published', featured: true, progress: 40 },
      { status: 'draft', progress: null },
      { status: 'archived', progress: 80 },
    ]);
    expect(s).toEqual({ total: 3, published: 1, draft: 1, archived: 1, featured: 1, avgProgress: 60 });
    expect(projectStats([]).avgProgress).toBeNull();
  });
  it('categoriesOf and initialsOf', () => {
    expect(categoriesOf([{ category: 'Software' }, { category: 'Education' }, { category: 'Software' }, {}])).toEqual(['Education', 'Software']);
    expect(initialsOf('Yaw Kofi Test')).toBe('YK');
    expect(initialsOf('')).toBe('?');
  });
});

describe('pretty', () => {
  it('capitalises words and keeps short acronyms', async () => {
    const { pretty } = await import('./projectAdmin');
    expect(pretty('ai')).toBe('AI');
    expect(pretty('business-projects')).toBe('Business Projects');
    expect(pretty('mobile_money')).toBe('Mobile Money');
  });
});
