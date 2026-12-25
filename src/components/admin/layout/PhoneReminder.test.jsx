import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import PhoneReminder from './PhoneReminder';

const show = (user, at = '/admin/dashboard') => {
  const store = configureStore({ reducer: { auth: () => ({ user, isAuthenticated: true }) } });
  return render(<Provider store={store}><MemoryRouter initialEntries={[at]}><PhoneReminder /></MemoryRouter></Provider>);
};
const admin = { role: 'admin', name: 'Yaw Test' };

describe('phone number reminder (C-118)', () => {
  it('asks a regular admin without a number to add it in My profile', () => {
    show({ ...admin, phone: null });
    expect(screen.getByRole('link', { name: 'Add it in My profile' }).getAttribute('href')).toBe('/admin/profile');
  });

  it.each([
    ['has a number', { ...admin, phone: '+233 24 000 0000' }],
    ['is a super admin', { ...admin, role: 'super_admin', phone: null }],
    ['has a sign-in that does not say', admin],
  ])('stays away when the person %s', (_why, user) => {
    const { container } = show(user);
    expect(container.innerHTML).toBe('');
  });

  it('stays away on My profile itself', () => {
    expect(show({ ...admin, phone: '' }, '/admin/profile').container.innerHTML).toBe('');
  });
});
