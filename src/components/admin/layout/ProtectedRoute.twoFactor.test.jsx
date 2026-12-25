import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const auth = vi.hoisted(() => ({ value: {} }));
vi.mock('react-redux', () => ({ useDispatch: () => () => {} }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => auth.value }));
vi.mock('../../../store/slices/authSlice', () => ({ verifySession: () => ({ type: 'verify' }) }));

import ProtectedRoute from './ProtectedRoute';

const open = (user) => {
  auth.value = { user, isAuthenticated: true, userRole: 'super_admin', userPermissions: [] };
  render(
    <MemoryRouter initialEntries={['/admin/dashboard']}>
      <Routes>
        <Route path="/admin/dashboard" element={<ProtectedRoute>dashboard</ProtectedRoute>} />
        <Route path="/admin/login" element="sign-in page" />
      </Routes>
    </MemoryRouter>
  );
};

describe('ProtectedRoute - two-factor sign-in (C-101)', () => {
  it('sends an admin without two-factor sign-in to set it up', () => {
    open({ twoFactorEnabled: false });
    expect(screen.getByText('sign-in page')).toBeTruthy();
  });

  it('opens the page when it is on', () => {
    open({ twoFactorEnabled: true });
    expect(screen.getByText('dashboard')).toBeTruthy();
  });
});
