import { describe, expect, it } from 'vitest';
import { depositPreview } from './projectDeposit';

describe('depositPreview', () => {
  it('is 60% now and 40% later', () => {
    expect(depositPreview('20000')).toEqual({ amount: 20000, deposit: 12000, balance: 8000 });
    expect(depositPreview(3045.5)).toEqual({ amount: 3045.5, deposit: 1827.3, balance: 1218.2 });
    expect(depositPreview('GHS 5,000')).toEqual({ amount: 5000, deposit: 3000, balance: 2000 });
  });
  it('gives nothing for custom or empty budgets', () => {
    expect(depositPreview('Custom')).toBeNull();
    expect(depositPreview('')).toBeNull();
    expect(depositPreview('0')).toBeNull();
  });
});
