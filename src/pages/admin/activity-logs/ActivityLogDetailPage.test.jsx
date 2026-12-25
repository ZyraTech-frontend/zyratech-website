import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const state = vi.hoisted(() => ({ log: null }));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../services/activityLogService', () => ({ default: { getLogs: async () => ({ logs: [state.log] }) } }));
import ActivityLogDetailPage from './ActivityLogDetailPage';

const show = async (extra) => {
  state.log = { id: 'l1', type: 'login', severity: 'success', description: 'Yaw Test signed in', user: { name: 'Yaw Test' }, timestamp: '2026-12-25T21:00:00Z', details: {}, metadata: { action: 'LOGIN', entity: 'User' }, ...extra };
  render(<MemoryRouter initialEntries={['/l/l1']}><Routes><Route path="/l/:logId" element={<ActivityLogDetailPage />} /></Routes></MemoryRouter>);
  await screen.findByText('Device and network');
};
const place = { city: 'Koforidua', region: 'Eastern', country: 'Ghana' };

describe('the place on an activity log (C-120, C-121)', () => {
  it('shows the exact spot with a map link', async () => {
    await show({ ...place, latitude: 6.0941, longitude: -0.2591 });
    expect(screen.getByRole('link', { name: /Open in Google Maps/ }).getAttribute('href')).toContain('6.094100');
  });
  it('keeps the town when the exact spot has been removed', async () => {
    await show({ ...place, latitude: null, longitude: null });
    expect(screen.getByText('Koforidua')).toBeTruthy();
    expect(screen.getByText('Not kept after 90 days')).toBeTruthy();
    expect(screen.queryByRole('link', { name: /Google Maps/ })).toBeNull();
  });
  it('says so when nothing was recorded', async () => {
    await show({ latitude: null, longitude: null });
    expect(screen.getByText('No location was recorded for this action.')).toBeTruthy();
  });
});
