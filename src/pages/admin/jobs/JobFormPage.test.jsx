import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-redux', () => ({ useDispatch: () => () => {} }));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: 'super_admin', userPermissions: [] }) }));
const svc = vi.hoisted(() => ({ updateJob: vi.fn(), job: null }));
vi.mock('../../../services/jobsService', () => ({ default: { getJob: () => Promise.resolve(svc.job), updateJob: svc.updateJob } }));

import JobFormPage from './JobFormPage';

const open = async () => {
  render(<MemoryRouter initialEntries={['/admin/jobs/edit/j1']}><Routes><Route path="/admin/jobs/edit/:id" element={<JobFormPage />} /></Routes></MemoryRouter>);
  return screen.findByLabelText(/Application deadline/);
};
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Next' }));

describe('Editing a job (C-106)', () => {
  beforeEach(() => {
    svc.updateJob.mockReset().mockResolvedValue({});
    svc.job = { id: 'j1', title: 'Cloud Specialist', type: 'Contract', description: 'Cloud', department: 'Media', level: 'Senior', status: 'active', locations: ['Koforidua'], responsibilities: ['A'], qualifications: ['B'], perks: [], applicationDeadline: '2027-01-12' };
  });

  it('saves the new deadline, keeps the team and level, and does not unpublish the job', async () => {
    const field = await open();
    expect(field.value).toBe('2027-01-12');
    fireEvent.change(field, { target: { value: '2027-02-01' } });
    next();
    await screen.findByText(/Key Responsibilities/);
    expect(svc.updateJob.mock.calls[0][1]).toMatchObject({ applicationDeadline: '2027-02-01', department: 'Media', level: 'Senior' });
    next(); await screen.findByText(/Minimum Salary/);
    next(); await screen.findByText(/Perks & Benefits/);
    next(); await screen.findByText('1 Feb 2027');
    fireEvent.click(screen.getByRole('button', { name: 'Update Job' }));
    await vi.waitFor(() => expect(screen.getByRole('button', { name: 'Update Job' }).disabled).toBe(false));
    expect(svc.updateJob.mock.calls.some(([, body]) => 'status' in body)).toBe(false);
  });

  it('shows why a deadline was refused next to the field', async () => {
    svc.updateJob.mockRejectedValue({ response: { data: { error: { code: 'INVALID_DEADLINE', message: 'The application deadline has passed. Choose a later date' } } } });
    await open();
    next();
    expect(await screen.findByText('The application deadline has passed. Choose a later date')).toBeTruthy();
  });
});
