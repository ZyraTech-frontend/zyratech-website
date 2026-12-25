import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const auth = vi.hoisted(() => ({ state: {}, sent: [] }));
vi.mock('react-redux', () => ({
  useDispatch: () => (action) => { auth.sent.push(action); return Promise.resolve({ payload: { user: {} } }); },
  useSelector: (fn) => fn({ auth: auth.state }),
}));
vi.mock('../../store/slices/authSlice', () => ({
  loginUser: (x) => ({ type: 'login', x }),
  changePassword: (x) => ({ type: 'changePassword', x }),
  submitKyc: (x) => ({ type: 'submitKyc', x }),
  verify2FACode: (x) => ({ type: '2fa', x }),
  recoverTwoFactor: (x) => ({ type: 'recover', x }),
  generateTwoFactorSetup: () => ({ type: 'generateTwoFactorSetup' }),
  enableTwoFactor: (x) => ({ type: 'enableTwoFactor', x }),
  clearError: () => ({ type: 'clear' }),
}));
vi.mock('../../services/authService', () => ({ default: { forgotPassword: vi.fn(), resetPassword: vi.fn() } }));
vi.mock('../../services/emailNotificationService', () => ({ default: { sendPasswordResetEmail: vi.fn() } }));
vi.mock('../../hooks/useSEO', () => ({ default: () => {} }));

import LoginPage from './LoginPage';
import ResetPasswordPage from './ResetPasswordPage';

describe('Sign-in screens (C-076)', () => {
  beforeEach(() => { auth.sent = []; auth.state = { user: null, isAuthenticated: false, loading: false, error: null }; });

  it('signs in with email and password; show-password works from the keyboard', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'yaw.test@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Secret1!' } });
    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(toggle.getAttribute('tabindex')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Sign in/ }));
    expect(auth.sent.find((a) => a.type === 'login').x).toEqual({ email: 'yaw.test@example.com', password: 'Secret1!' });
  });

  it('Ghana Card needs the front and the back; they go as "front" and "back"', () => {
    auth.state = { user: { name: 'Ama Test', role: 'admin', twoFactorEnabled: true, kycStatus: 'not_submitted' }, isAuthenticated: true, loading: false };
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    expect(screen.getByText('Verify your identity')).toBeTruthy();
    const front = new File(['x'], 'front.jpg', { type: 'image/jpeg' });
    const back = new File(['y'], 'back.jpg', { type: 'image/jpeg' });
    fireEvent.change(screen.getByLabelText('Front of the card'), { target: { files: [front] } });
    fireEvent.click(screen.getByRole('button', { name: /Send for review/ }));
    expect(screen.getByText('Add the back of your card')).toBeTruthy();
    expect(auth.sent.find((a) => a.type === 'submitKyc')).toBeUndefined();
    fireEvent.change(screen.getByLabelText('Back of the card'), { target: { files: [back] } });
    fireEvent.click(screen.getByRole('button', { name: /Send for review/ }));
    const fd = auth.sent.find((a) => a.type === 'submitKyc').x;
    expect([...fd.keys()]).toEqual(['documentType', 'front', 'back']);
    expect(fd.get('documentType')).toBe('national_id');
    expect(fd.get('back').name).toBe('back.jpg');
  });

  it('a passport needs only the photo page', () => {
    auth.state = { user: { name: 'Ama Test', role: 'admin', twoFactorEnabled: true, kycStatus: 'not_submitted' }, isAuthenticated: true, loading: false };
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    fireEvent.click(screen.getByLabelText('Passport'));
    expect(screen.queryByLabelText('Back of the card')).toBeNull();
    fireEvent.change(screen.getByLabelText('Passport photo page'), { target: { files: [new File(['x'], 'p.jpg', { type: 'image/jpeg' })] } });
    fireEvent.click(screen.getByRole('button', { name: /Send for review/ }));
    const fd = auth.sent.find((a) => a.type === 'submitKyc').x;
    expect([...fd.keys()]).toEqual(['documentType', 'front']);
  });

  it('first sign-in checks the same password rules as the API (lowercase too)', () => {
    auth.state = { user: { name: 'Ama Test', role: 'admin', mustChangePassword: true }, isAuthenticated: true, loading: false };
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Temporary password'), { target: { value: 'Temp1234!' } });
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'NOLOWER1!' } });
    fireEvent.change(screen.getByLabelText('Type the new password again'), { target: { value: 'NOLOWER1!' } });
    fireEvent.click(screen.getByRole('button', { name: /Save password/ }));
    expect(screen.getByRole('alert').textContent).toMatch(/lowercase/);
    expect(auth.sent.find((a) => a.type === 'changePassword')).toBeUndefined();
  });

  it('reset page explains a missing link', () => {
    render(<MemoryRouter initialEntries={['/admin/reset-password']}><ResetPasswordPage /></MemoryRouter>);
    expect(screen.getByText("This link doesn't work")).toBeTruthy();
  });
});
