import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const http = vi.hoisted(() => ({ post: vi.fn(), put: vi.fn(), get: vi.fn() }));
vi.mock('../../../services/api', () => ({ default: http }));

import RejectApplicationDialog from './RejectApplicationDialog';
import paymentService from '../../../services/paymentService';
import trainingApplicationService from '../../../services/trainingApplicationService';

const paid = { hasPaid: true, payment: { currency: 'GHS', amount: 2200, reference: 'ZT-1', paidAt: '2026-12-20T10:00:00Z' } };
const setup = (props) => {
  const p = { isOpen: true, onClose: vi.fn(), onConfirm: vi.fn(() => Promise.resolve()), applicantName: 'Yaw Test', ...props };
  render(<RejectApplicationDialog {...p} />);
  fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'Course is full' } });
  return p;
};

describe('Reject with a refund (C-103)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('offers the refund only to people who can use Payments', async () => {
    const p = setup({ paymentInfo: paid, canRefund: true });
    fireEvent.click(screen.getByRole('button', { name: /Refund GHS 2,200.00 and reject/ }));
    await waitFor(() => expect(p.onConfirm).toHaveBeenCalledWith(true, 'Course is full'));
    await waitFor(() => expect(p.onClose).toHaveBeenCalled());
  });

  it('without that access: says why, and rejects without a refund', async () => {
    const p = setup({ paymentInfo: paid, canRefund: false });
    expect(screen.queryByRole('button', { name: /^Refund/ })).toBeNull();
    expect(screen.getByText(/payments team is told straight away/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reject without refund' }));
    await waitFor(() => expect(p.onConfirm).toHaveBeenCalledWith(false, 'Course is full'));
  });

  it('stays open and shows why when the refund fails', async () => {
    const p = setup({ paymentInfo: paid, canRefund: true, onConfirm: vi.fn(() => Promise.reject({ userMessage: 'Refund failed: Insufficient balance' })) });
    fireEvent.click(screen.getByRole('button', { name: /^Refund/ }));
    expect((await screen.findByRole('alert')).textContent).toBe('Refund failed: Insufficient balance');
    expect(p.onClose).not.toHaveBeenCalled();
  });

  it('a refund counts only when the API says success, on the old API too', async () => {
    http.post.mockResolvedValueOnce({ data: { success: true, message: 'Payment refunded successfully', data: { status: 'failed', message: 'Refund failed: no funds' } } });
    await expect(paymentService.refundPayment('ZT-1', { reason: 'x' })).rejects.toMatchObject({ userMessage: 'Refund failed: no funds' });
    http.post.mockResolvedValueOnce({ data: { success: true, data: { status: 'success', message: 'ok' } } });
    await expect(paymentService.refundPayment('ZT-1', { reason: 'x' })).resolves.toMatchObject({ status: 'success' });
  });

  it('refunds first; a failed refund rejects nobody', async () => {
    http.post.mockRejectedValueOnce({ userMessage: 'Refund failed' });
    await expect(trainingApplicationService.rejectApplication('a1', { reviewNotes: 'x', refundReference: 'ZT-1' })).rejects.toBeTruthy();
    expect(http.put).not.toHaveBeenCalled();
  });

  it('says so when the refund went through but the rejection did not', async () => {
    http.post.mockResolvedValueOnce({ data: { data: { status: 'success' } } });
    http.put.mockRejectedValueOnce(new Error('down'));
    await expect(trainingApplicationService.rejectApplication('a1', { reviewNotes: 'x', refundReference: 'ZT-1' }))
      .rejects.toMatchObject({ refunded: true, userMessage: expect.stringMatching(/not be refunded twice/) });
  });
});
