import { describe, it, expect } from 'vitest';
import { paymentCallbackUrl } from './paymentCallback';

describe('paymentCallbackUrl', () => {
  it('returns to the verify page of the site the payer is on', () => {
    expect(paymentCallbackUrl('https://dev.zyratechhub.com')).toBe('https://dev.zyratechhub.com/payment/verify');
    expect(paymentCallbackUrl('https://zyratechhub.com/')).toBe('https://zyratechhub.com/payment/verify');
  });
});
