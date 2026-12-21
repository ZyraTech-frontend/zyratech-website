import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import CoursePrice from './CoursePrice';

describe('Course price on the public site (C-065)', () => {
  it('shows the discounted price, the old price crossed out and the % off', () => {
    render(<CoursePrice course={{ price: 'GHS 2,800', activeDiscountPercent: 20 }} />);
    expect(screen.getByText('GHS 2,240')).toBeTruthy();
    expect(screen.getByText('GHS 2,800').className).toMatch(/line-through/);
    expect(screen.getByText('20% off')).toBeTruthy();
  });
  it('shows just the price without a discount', () => {
    render(<CoursePrice course={{ price: 'GHs 1,500', activeDiscountPercent: 0 }} />);
    expect(screen.getByText('GHS 1,500')).toBeTruthy();
    expect(screen.queryByText(/% off/)).toBeNull();
  });
});
