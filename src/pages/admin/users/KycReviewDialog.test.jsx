import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import KycReviewDialog from './KycReviewDialog';
import { userService } from '../../../services/userService';

vi.mock('../../../services/userService', () => ({ userService: { getKyc: vi.fn(), reviewKyc: vi.fn() } }));

const admin = { id: 'u2', name: 'Ama Test', email: 'ama.test@example.com' };
const pending = {
  userId: 'u2',
  kycStatus: 'pending',
  document: { type: 'national_id', label: 'National ID (Ghana Card)', twoSided: true, front: 'https://files.example.com/front.pdf?sig=1', back: 'https://files.example.com/back.pdf?sig=2', linkExpiresInSeconds: 900 },
  reviewNotes: null,
  submittedAt: '2026-12-10T10:00:00.000Z',
  updatedAt: '2026-12-10T10:00:00.000Z',
};

const setup = () => {
  const onClose = vi.fn();
  const onDone = vi.fn();
  render(<KycReviewDialog admin={admin} onClose={onClose} onDone={onDone} />);
  return { onClose, onDone };
};

describe('KycReviewDialog (Q-012)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the front and the back of the card', async () => {
    userService.getKyc.mockResolvedValue(pending);
    setup();
    expect(await screen.findByRole('link', { name: /Open front/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Open front/ }).getAttribute('href')).toBe(pending.document.front);
    expect(screen.getByRole('link', { name: /Open back/ }).getAttribute('href')).toBe(pending.document.back);
    expect(userService.getKyc).toHaveBeenCalledWith('u2');
  });

  it('an old upload with only the front cannot be approved', async () => {
    userService.getKyc.mockResolvedValue({ ...pending, document: { ...pending.document, back: null } });
    setup();
    expect(await screen.findByText(/Only the front was sent/)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Approve ID/ }).disabled).toBe(true);
    expect(screen.getByText('Not uploaded')).toBeTruthy();
  });

  it('approves the ID', async () => {
    userService.getKyc.mockResolvedValue(pending);
    userService.reviewKyc.mockResolvedValue({});
    const { onDone, onClose } = setup();
    fireEvent.click(await screen.findByRole('button', { name: /Approve ID/ }));
    await waitFor(() => expect(userService.reviewKyc).toHaveBeenCalledWith('u2', 'verified', undefined));
    expect(onDone).toHaveBeenCalledWith('verified');
    expect(onClose).toHaveBeenCalled();
  });

  it('needs a reason before rejecting', async () => {
    userService.getKyc.mockResolvedValue(pending);
    userService.reviewKyc.mockResolvedValue({});
    setup();
    fireEvent.click(await screen.findByRole('button', { name: /^Reject$/ }));
    fireEvent.click(screen.getByRole('button', { name: /Reject ID/ }));
    expect(screen.getByText(/Say why/)).toBeTruthy();
    expect(userService.reviewKyc).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/Why are you rejecting it/), { target: { value: 'Photo is blurry' } });
    fireEvent.click(screen.getByRole('button', { name: /Reject ID/ }));
    await waitFor(() => expect(userService.reviewKyc).toHaveBeenCalledWith('u2', 'rejected', 'Photo is blurry'));
  });

  it('says so when nothing was uploaded', async () => {
    userService.getKyc.mockResolvedValue({ userId: 'u2', kycStatus: 'not_submitted', document: null });
    setup();
    expect(await screen.findByText(/No ID uploaded yet/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Approve ID/ })).toBeNull();
  });

  it('offers Try again when loading fails', async () => {
    userService.getKyc.mockImplementationOnce(() => Promise.reject(new Error('net'))).mockResolvedValue(pending);
    setup();
    fireEvent.click(await screen.findByRole('button', { name: /Try again/ }));
    expect(await screen.findByRole('button', { name: /Approve ID/ })).toBeTruthy();
  });
});
