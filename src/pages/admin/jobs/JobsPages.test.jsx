import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-redux', async () => (await import('../../../test/reduxStub')).default());
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../components/admin/common/ActivityPanel', () => ({ default: () => null }));
vi.mock('../../../components/admin/assignment/AssignmentCard', () => ({ default: () => null }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: 'super_admin', userPermissions: [] }) }));
vi.mock('../../../hooks/useAdminAccess', () => ({ default: () => ({ isSuper: true }) }));
const svc = vi.hoisted(() => ({ jobs: [], apps: {}, app: null, calls: [], statusCalls: [] }));
vi.mock('../../../services/jobsService', () => ({
  default: {
    getAllJobsAdmin: () => Promise.resolve(svc.jobs),
    getJobApplications: (jobId, params) => { svc.calls.push([jobId, params]); return Promise.resolve(svc.apps[jobId] || []); },
    getApplication: () => Promise.resolve(svc.app),
    updateApplicationStatus: (id, status, note) => { svc.statusCalls.push([id, status, note]); return Promise.resolve({}); },
    updateJob: () => Promise.resolve({}),
    deleteJob: () => Promise.resolve({}),
  },
}));

import JobsManagementPage from './JobsManagementPage';
import JobApplicationDetailsPage from './JobApplicationDetailsPage';

describe('Jobs (C-077)', () => {
  beforeEach(() => {
    svc.calls = []; svc.statusCalls = [];
    svc.jobs = [
      { id: 'j1', title: 'Infrastructure & Cloud Specialist', type: 'full-time', location: 'Koforidua', status: 'draft', createdAt: '2026-11-09T09:32:00Z' },
      { id: 'j2', title: 'Iho78', type: 'part-time', status: 'active', createdAt: '2026-12-01T09:32:00Z' },
    ];
    svc.apps = { j2: [
      { id: 'a1', firstName: 'Yaw', lastName: 'Test', email: 'yaw.test@example.com', status: 'pending', submittedAt: '2026-12-16T10:00:00Z' },
      { id: 'a2', firstName: 'Ama', lastName: 'Test', email: 'ama.test@example.com', status: 'approved', submittedAt: '2026-12-15T10:00:00Z' },
    ] };
  });

  it('shows real locations, counts per job and asks for up to 100 applications per job', async () => {
    render(<MemoryRouter><JobsManagementPage /></MemoryRouter>);
    expect(await screen.findByText('Infrastructure & Cloud Specialist')).toBeTruthy();
    expect(screen.getByText('Koforidua')).toBeTruthy();
    expect(await screen.findByText('2 applications')).toBeTruthy();
    expect(screen.getByText('1 to review')).toBeTruthy();
    expect(svc.calls).toContainEqual(['j2', { limit: 100 }]);
  });

  it('applications show the real applied date, not N/A', async () => {
    render(<MemoryRouter><JobsManagementPage /></MemoryRouter>);
    await screen.findByText('2 applications');
    fireEvent.click(screen.getByRole('tab', { name: /Applications/ }));
    const table = await screen.findByRole('table');
    expect(within(table).getByText('Yaw Test')).toBeTruthy();
    expect(within(table).queryByText('N/A')).toBeNull();
    expect(within(table).getByText('16 Dec')).toBeTruthy();
  });

  it('approves an application with a note', async () => {
    svc.app = { id: 'a1', firstName: 'Yaw', lastName: 'Test', email: 'yaw.test@example.com', jobTitle: 'Iho78', status: 'pending', submittedAt: '2026-12-16T10:00:00Z', message: 'Hello', workExperience: 14 };
    render(<MemoryRouter initialEntries={['/admin/jobs/applications/a1']}><Routes><Route path="/admin/jobs/applications/:id" element={<JobApplicationDetailsPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Yaw Test' })).toBeTruthy();
    expect(screen.getByText('1 year 2 months')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByRole('textbox'), { target: { value: 'Strong CV' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Approve' }));
    await vi.waitFor(() => expect(svc.statusCalls).toEqual([['a1', 'approved', 'Strong CV']]));
  });
});
