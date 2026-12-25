import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ResetTwoFactorDialog from './ResetTwoFactorDialog';
import { userService } from '../../../services/userService';

vi.mock('../../../services/userService', () => ({ userService: { resetTwoFactor: vi.fn() } }));

const setup = () => {
  const props = { onClose: vi.fn(), onDone: vi.fn() };
  render(<ResetTwoFactorDialog admin={{ id: 'u2', name: 'Ama Test', email: 'ama.test@example.com' }} {...props} />);
  return { ...props, reset: screen.getByRole('button', { name: 'Reset two-factor sign-in' }) };
};

describe('ResetTwoFactorDialog (C-100)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('needs a reason and the identity check before it resets', async () => {
    userService.resetTwoFactor.mockResolvedValue({});
    const { onClose, onDone, reset } = setup();
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: ' phone stolen ' } });
    expect(reset.disabled).toBe(true);
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(reset);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(userService.resetTwoFactor).toHaveBeenCalledWith('u2', 'phone stolen');
    expect(onDone).toHaveBeenCalled();
  });

  it('stays open with the message when it fails', async () => {
    userService.resetTwoFactor.mockRejectedValue({ userMessage: 'Two-factor sign-in is not on for this account' });
    const { onClose, reset } = setup();
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'phone lost' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(reset);
    expect((await screen.findByRole('alert')).textContent).toContain('not on for this account');
    expect(onClose).not.toHaveBeenCalled();
  });
});
