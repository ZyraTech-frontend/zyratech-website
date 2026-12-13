import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

const makeStore = (user) =>
  configureStore({
    reducer: { auth: (s = { user, isAuthenticated: !!user, token: 't', loading: false, error: null }) => s },
  });

const renderAt = (path, user) =>
  render(
    <Provider store={makeStore(user)}>
      <MemoryRouter initialEntries={[path]}>
        <ProtectedRoute><div>PAGE OPEN</div></ProtectedRoute>
      </MemoryRouter>
    </Provider>
  );

describe('ProtectedRoute by page address (D-023)', () => {
  it('opens a page when the admin has its key', () => {
    renderAt('/admin/blog', { role: 'admin', permissions: ['blog_articles'] });
    expect(screen.getByText('PAGE OPEN')).toBeTruthy();
  });
  it('shows "not allowed" when the key is missing', () => {
    renderAt('/admin/payments', { role: 'admin', permissions: ['blog_articles'] });
    expect(screen.getByTestId('not-allowed')).toBeTruthy();
    expect(screen.queryByText('PAGE OPEN')).toBeNull();
  });
  it('opens everything for a super admin', () => {
    renderAt('/admin/payments', { role: 'super_admin', permissions: [] });
    expect(screen.getByText('PAGE OPEN')).toBeTruthy();
  });
});
