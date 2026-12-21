import { describe, expect, it } from 'vitest';
import { appStats, countsByJob, experienceText, jobTypeLabel, normalizeApplication, normalizeJob } from './jobsAdmin';

describe('jobs admin helpers', () => {
  it('labels job types however the API spells them', () => {
    expect(jobTypeLabel('full-time')).toBe('Full-time');
    expect(jobTypeLabel('Part-time')).toBe('Part-time');
    expect(jobTypeLabel('NATIONAL_SERVICE')).toBe('National service');
    expect(jobTypeLabel('apprenticeship')).toBe('Apprenticeship');
    expect(jobTypeLabel(null)).toBe('Job');
  });

  it('normalizes a job from the admin API', () => {
    const j = normalizeJob({ id: 'j1', title: 'Cloud', type: 'full-time', location: 'Koforidua' });
    expect(j).toMatchObject({ typeLabel: 'Full-time', locations: ['Koforidua'], status: 'draft', requirements: [], benefits: [] });
  });

  it('reads the real application date (submittedAt) and the applicant name', () => {
    const a = normalizeApplication({ id: 'a1', firstName: 'Yaw', lastName: 'Test', submittedAt: '2026-12-16T10:00:00Z', status: 'pending' }, { id: 'j1', title: 'Iho78', type: 'part-time' });
    expect(a).toMatchObject({ name: 'Yaw Test', appliedAt: '2026-12-16T10:00:00Z', jobId: 'j1', jobTitle: 'Iho78', jobType: 'Part-time' });
    expect(normalizeApplication({ firstName: 'N/A', lastName: 'N/A', email: 'a@example.com' }).name).toBe('a@example.com');
  });

  it('counts applications', () => {
    const apps = [{ jobId: 'j1', status: 'pending' }, { jobId: 'j1', status: 'approved', assignedToId: 'u1' }, { jobId: 'j2', status: 'rejected' }];
    expect(appStats(apps)).toEqual({ total: 3, pending: 1, approved: 1, rejected: 1, unassigned: 2 });
    expect(countsByJob(apps)).toEqual({ j1: { total: 2, pending: 1 }, j2: { total: 1, pending: 0 } });
  });

  it('says experience in plain words', () => {
    expect(experienceText(1)).toBe('1 month');
    expect(experienceText(14)).toBe('1 year 2 months');
    expect(experienceText(24)).toBe('2 years');
    expect(experienceText(0)).toBe('No experience yet');
    expect(experienceText(undefined)).toBeNull();
  });
});
