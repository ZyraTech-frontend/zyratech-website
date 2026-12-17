import { describe, it, expect } from 'vitest';
import { durationFromDates, formatCourseDate } from './courseSchedule';

// Same cases as the API's schedule.test.ts, so both sides always agree (C-063)
describe('course duration from dates', () => {
  it('matches the API', () => {
    expect(durationFromDates('2027-01-12', '2027-01-12')).toBe('1 day');
    expect(durationFromDates('2027-01-12', '2027-01-16')).toBe('5 days');
    expect(durationFromDates('2027-01-11', '2027-04-04')).toBe('12 weeks');
    expect(durationFromDates('2027-01-11', '2027-02-21')).toBe('6 weeks');
    expect(durationFromDates('2027-01-01', '2027-06-30')).toBe('6 months');
    expect(durationFromDates('2027-04-04', '2027-01-11')).toBe('');
    expect(durationFromDates('', '2027-01-11')).toBe('');
  });
  it('formats dates for people', () => {
    expect(formatCourseDate('2027-01-12')).toBe('12 Jan 2027');
    expect(formatCourseDate(null)).toBe('');
  });
});
