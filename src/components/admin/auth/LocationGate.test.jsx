import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const state = vi.hoisted(() => ({ user: null, has: false, ensure: null }));
vi.mock('../../common/SiteLogo', () => ({ default: () => null }));
vi.mock('react-redux', () => ({ useDispatch: () => () => {} }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ user: state.user }) }));
vi.mock('../../../store/slices/authSlice', () => ({ logoutUser: () => ({}) }));
vi.mock('../../../services/clientLocation', () => ({ hasLocation: () => state.has, ensureLocation: () => state.ensure() }));
import LocationGate from './LocationGate';

const show = () => render(<LocationGate><p>DASHBOARD</p></LocationGate>);
beforeEach(() => Object.assign(state, { user: { role: 'super_admin', locationRequired: true }, has: false }));

describe('LocationGate (C-120)', () => {
  it('blocks without a location, says how to allow it, and opens after Try again', async () => {
    state.ensure = () => Promise.reject(Object.assign(new Error('x'), { code: 'denied' }));
    show();
    await screen.findByText(/Location is blocked for this site/);
    expect(screen.queryByText('DASHBOARD')).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeTruthy();
    state.ensure = () => Promise.resolve({});
    fireEvent.click(screen.getByRole('button', { name: /Try again/ }));
    await screen.findByText('DASHBOARD');
  });

  it('stays out of the way when it is known or the API does not require it', () => {
    state.has = true;
    const { unmount } = show();
    expect(screen.getByText('DASHBOARD')).toBeTruthy();
    unmount();
    Object.assign(state, { has: false, user: { locationRequired: false } });
    show();
    expect(screen.getByText('DASHBOARD')).toBeTruthy();
  });
});
