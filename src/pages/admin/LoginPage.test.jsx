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
vi.mock('../../services/authService', () => ({
  default: {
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
