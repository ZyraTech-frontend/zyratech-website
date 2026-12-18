import { describe, it, expect } from 'vitest';
import { paymentCallbackUrl, isProjectPaymentResult, formatPaidAmount } from './paymentCallback';

describe('paymentCallbackUrl', () => {
  it('returns to the verify page of the site the payer is on', () => {
    expect(paymentCallbackUrl('https://dev.zyratechhub.com')).toBe('https://dev.zyratechhub.com/payment/verify');
    expect(paymentCallbackUrl('https://zyratechhub.com/')).toBe('https://zyratechhub.com/payment/verify');
  });
});


describe('payment result helpers', () => {
  it('uses the payment type from the API before the browser note', () => {
    expect(isProjectPaymentResult({ paymentType: 'project' }, null)).toBe(true);
    expect(isProjectPaymentResult({ paymentType: 'training' }, 'leftover-id')).toBe(false);
    expect(isProjectPaymentResult({ projectTitle: 'Site' }, null)).toBe(true);
    expect(isProjectPaymentResult({}, null)).toBe(false);
  });

  it('formats amounts in cedis', () => {
    expect(formatPaidAmount(4263.5)).toBe('GHS 4,263.50');
    expect(formatPaidAmount('2400')).toBe('GHS 2,400.00');
    expect(formatPaidAmount('GHS 10')).toBe('GHS 10');
    expect(formatPaidAmount(undefined)).toBe('');
  });
});
