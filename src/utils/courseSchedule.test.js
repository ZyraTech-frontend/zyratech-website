import { describe, it, expect } from 'vitest';
import { coursePriceInfo, discountPreview, formatCourseDate, isDeadlinePassed } from './courseSchedule';

// C-065: same rules as the API's courseRules.ts
describe('course price, discount and deadline', () => {
  it('previews a discount in the admin form', () => {
    expect(discountPreview('2800', '20')).toBe('GHS 2,240');
    expect(discountPreview('GHS 2,800', 20)).toBe('GHS 2,240');
    expect(discountPreview('2800', '')).toBe('');
    expect(discountPreview('2800', '95')).toBe('');
  });

  it('shows the discounted price and the old price while a discount is on', () => {
    expect(coursePriceInfo({ price: 'GHS 2,800', activeDiscountPercent: 20, discountEndsAt: '2026-12-31' }))
      .toEqual({ pay: 'GHS 2,240', was: 'GHS 2,800', percent: 20, endsAt: '2026-12-31', payAmount: 2240 });
    expect(coursePriceInfo({ price: 'GHs 1,500', activeDiscountPercent: 0 }))
      .toEqual({ pay: 'GHS 1,500', was: '', percent: 0, endsAt: '', payAmount: 1500 });
  });

  it('formats deadlines and knows when they have passed', () => {
    expect(formatCourseDate('2027-01-12')).toBe('12 Jan 2027');
    expect(formatCourseDate('15th March, 2026')).toBe('15 Mar 2026');
    expect(formatCourseDate('Rolling Admission')).toBe('Rolling Admission');
    expect(isDeadlinePassed({ applicationDeadline: '2027-03-15' }, new Date('2027-03-15T23:00:00Z'))).toBe(false);
    expect(isDeadlinePassed({ applicationDeadline: '2027-03-15' }, new Date('2027-03-16T00:00:00Z'))).toBe(true);
  });
});
