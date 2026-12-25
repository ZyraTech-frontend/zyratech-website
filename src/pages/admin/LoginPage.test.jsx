import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import authReducer from '../../store/slices/authSlice';

// Mandatory admin 2FA (C-093): every admin without twoFactorEnabled must set it up before the dashboard,
// no skip, super_admin included.
const login = vi.fn();
const generate2FA = vi.fn(() => Promise.resolve({ secret: 'ABC123', qrCode: 'data:image/png;base64,x' }));
const enable2FA = vi.fn(() => Promise.resolve({ user: { twoFactorEnabled: true } }));
const verify2FACode = vi.fn();
const recover2FA = vi.fn();
const createRecoveryCodes = vi.fn();
vi.mock('../../services/authService', () => ({
  default: {
    verify2FACode: (...a) => verify2FACode(...a),
    recover2FA: (...a) => recover2FA(...a),
    createRecoveryCodes: (...a) => createRecoveryCodes(...a),
    login: (...a) => login(...a),
    generate2FA: (...a) => generate2FA(...a),
    enable2FA: (...a) => enable2FA(...a),
    forgotPassword: vi.fn(),
  }
}));
vi.mock('../../services/emailNotificationService', () => ({ default: { sendPasswordResetEmail: vi.fn() } }));
vi.mock('../../services/activityLogService', () => ({ default: { logAction: vi.fn() } }));

import LoginPage from './LoginPage';

const renderLoginPage = () => render(
  <Provider store={configureStore({ reducer: { auth: authReducer } })}>
    <MemoryRouter initialEntries={['/admin/login']}>
      <LoginPage />
    </MemoryRouter>
  </Provider>
);

describe('Admin login - mandatory two-factor setup (C-093)', () => {
  beforeEach(() => {
    login.mockClear();
    generate2FA.mockClear();
    enable2FA.mockClear();
  });

  const signIn = async (user) => {
    login.mockResolvedValueOnce({ user, token: 't1', refreshToken: 'r1' });
    renderLoginPage();
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'admin@zyratechhub.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-horse' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => expect(login).toHaveBeenCalled());
  };

  it('sends a fully set-up admin straight to the dashboard, not the 2FA screen', async () => {
    await signIn({ role: 'admin', mustChangePassword: false, twoFactorEnabled: true, kycStatus: 'verified' });
    expect(await screen.findByText('Signed in')).toBeTruthy();
    expect(generate2FA).not.toHaveBeenCalled();
  });

  it('forces an admin without 2FA into the mandatory setup screen before the dashboard', async () => {
    await signIn({ role: 'admin', mustChangePassword: false, twoFactorEnabled: false, kycStatus: 'verified' });
    expect(await screen.findByText(/Turn on two-factor sign-in/i)).toBeTruthy();
    expect(screen.queryByText('Signed in')).toBeNull();
    await waitFor(() => expect(generate2FA).toHaveBeenCalled());
  });

  it('applies the same mandatory 2FA rule to super_admin', async () => {
    await signIn({ role: 'super_admin', mustChangePassword: false, twoFactorEnabled: false, kycStatus: 'not_submitted' });
    expect(await screen.findByText(/Turn on two-factor sign-in/i)).toBeTruthy();
  });

  it('completes setup, enables 2FA, and moves on once the code is confirmed', async () => {
    await signIn({ id: 'u1', role: 'admin', mustChangePassword: false, twoFactorEnabled: false, kycStatus: 'verified' });
    await screen.findByText(/Turn on two-factor sign-in/i);
    await waitFor(() => expect(generate2FA).toHaveBeenCalled());

    fireEvent.change(screen.getByLabelText('6-digit code'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /turn on two-factor sign-in/i }));

    await waitFor(() => expect(enable2FA).toHaveBeenCalledWith('123456'));
    expect(await screen.findByText('Signed in')).toBeTruthy();
  });

  it('a password change still goes to 2FA setup next, not straight to the dashboard', async () => {
    await signIn({ role: 'admin', mustChangePassword: true, twoFactorEnabled: false, kycStatus: 'verified' });
    expect(await screen.findByText('Set your password')).toBeTruthy();
  });
});

describe('Admin login - lost phone (C-100)', () => {
  const admin = { id: 'u1', email: 'yaw.test@example.com', role: 'admin', mustChangePassword: false, twoFactorEnabled: true, kycStatus: 'verified', recoveryCodesLeft: 0 };
  const codes = Array.from({ length: 10 }, (_, i) => `AAAA-BBBB-CC${String(i).padStart(2, '2')}`);
  beforeEach(() => { [login, generate2FA, enable2FA, verify2FACode, recover2FA, createRecoveryCodes].forEach((f) => f.mockClear()); localStorage.clear(); });

  const toCodeStep = async () => {
    login.mockResolvedValueOnce({ requires2FA: true, tempToken: 'temp' });
    renderLoginPage();
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: admin.email } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Test-Only-1!' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await screen.findByText("Check it's you");
  };
  const typeCode = () => {
    fireEvent.change(screen.getByLabelText('6-digit code'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /verify/i }));
  };
  const useRecoveryCode = () => {
    fireEvent.click(screen.getByRole('button', { name: /can't use your phone/i }));
    fireEvent.change(screen.getByLabelText('Recovery code'), { target: { value: 'aaaa-bbbb-cccc' } });
  };

  it('gives codes to an admin who has none, and waits until they are saved', async () => {
    verify2FACode.mockResolvedValueOnce({ user: admin, token: 't' });
    createRecoveryCodes.mockResolvedValueOnce(codes);
    await toCodeStep();
    typeCode();
    expect(await screen.findByText('Save your recovery codes')).toBeTruthy();
    expect(createRecoveryCodes).toHaveBeenCalledWith('123456');
    expect(screen.getAllByRole('listitem').filter((l) => codes.includes(l.textContent))).toHaveLength(10);
    expect(JSON.stringify({ ...localStorage })).not.toContain(codes[0]);
    const go = screen.getByRole('button', { name: /continue/i });
    expect(go.disabled).toBe(true);
    fireEvent.click(screen.getByLabelText(/saved these codes/i));
    fireEvent.click(go);
    expect(await screen.findByText('Signed in')).toBeTruthy();
  });

  it.each([['the codes cannot be made', 0], ['the API has no recovery codes yet', undefined]])('still signs in when %s', async (_, left) => {
    verify2FACode.mockResolvedValueOnce({ user: { ...admin, recoveryCodesLeft: left }, token: 't' });
    createRecoveryCodes.mockRejectedValue(new Error('down'));
    await toCodeStep();
    typeCode();
    expect(await screen.findByText('Signed in')).toBeTruthy();
    expect(createRecoveryCodes).toHaveBeenCalledTimes(left === 0 ? 1 : 0);
  });

  it('lost phone: goes straight to setting up a new one', async () => {
    recover2FA.mockResolvedValueOnce({ user: { ...admin, twoFactorEnabled: false }, token: 't' });
    await toCodeStep();
    useRecoveryCode();
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    await waitFor(() => expect(recover2FA).toHaveBeenCalledWith('AAAA-BBBB-CCCC', true));
    expect(await screen.findByText(/requires two-factor sign-in/i)).toBeTruthy();
  });

  it('phone left at home: signs in once and keeps two-factor on', async () => {
    recover2FA.mockResolvedValueOnce({ user: { ...admin, recoveryCodesLeft: 9 }, token: 't' });
    await toCodeStep();
    useRecoveryCode();
    fireEvent.click(screen.getByLabelText(/don't have it with me/i));
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    await waitFor(() => expect(recover2FA).toHaveBeenCalledWith('AAAA-BBBB-CCCC', false));
    expect(await screen.findByText('Signed in')).toBeTruthy();
  });

  it('a wrong code shows why and stays on the page', async () => {
    recover2FA.mockRejectedValueOnce({ userMessage: 'That recovery code is wrong or already used' });
    await toCodeStep();
    useRecoveryCode();
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    expect((await screen.findByRole('alert')).textContent).toContain('wrong or already used');
  });
});
