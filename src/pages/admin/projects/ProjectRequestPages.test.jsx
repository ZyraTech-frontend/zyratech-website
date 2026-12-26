import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-redux', async () => (await import('../../../test/reduxStub')).default());
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../components/admin/common/ActivityPanel', () => ({ default: () => null }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: 'super_admin', userPermissions: [] }) }));

const svc = vi.hoisted(() => ({ getAdminProjectRequests: vi.fn(), getProjectRequestById: vi.fn(), updateProjectRequestStatus: vi.fn(), deleteProjectRequest: vi.fn() }));
vi.mock('../../../services/projectRequestService', () => ({ default: svc }));
const getTransactions = vi.fn();
vi.mock('../../../services/paymentService', () => ({ default: { getTransactions: (...a) => getTransactions(...a) } }));

import ProjectRequestsManagementPage from './ProjectRequestsManagementPage';
import ProjectRequestDetailsPage from './ProjectRequestDetailsPage';

const yaw = {
  id: 'r1', fullName: 'Yaw Test', email: 'yaw.test@example.com', phone: '+233200000000', projectTitle: 'PubFlow',
  description: 'A publishing app', projectType: 'mobile', packageType: 'business-projects', budget: '20000',
  timeline: '6-12 months', technologies: ['React'], status: 'pending', createdAt: '2026-12-10T10:00:00Z', updatedAt: '2026-12-10T10:00:00Z',
};
const ama = { ...yaw, id: 'r2', fullName: 'Ama Test', email: 'ama.test@example.com', projectTitle: 'CustoCare AI', packageType: 'enterprise', status: 'approved', createdAt: '2026-12-01T10:00:00Z' };

describe('Project requests list (C-072)', () => {
  beforeEach(() => { Object.values(svc).forEach((f) => f.mockReset()); });

  it('shows the requests, the waiting count and filters by status', async () => {
    svc.getAdminProjectRequests.mockResolvedValue({ requests: [yaw, ama] });
    render(<MemoryRouter><ProjectRequestsManagementPage /></MemoryRouter>);
    expect((await screen.findAllByText('PubFlow')).length).toBeGreaterThan(0);
    expect(screen.getByText('Waiting for review')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Approved/ }));
    expect(screen.queryAllByText('PubFlow').filter((n) => n.closest('table, ul')).length).toBe(0);
    expect(screen.getAllByText('CustoCare AI').length).toBeGreaterThan(0);
  });

  it('approves from the table through the review dialog', async () => {
    svc.getAdminProjectRequests.mockResolvedValue({ requests: [yaw] });
    svc.updateProjectRequestStatus.mockResolvedValue({ ...yaw, status: 'approved' });
    render(<MemoryRouter><ProjectRequestsManagementPage /></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Approve' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /Approve request/ }));
    await screen.findByRole('tab', { name: /Approved\s*1/ });
    expect(svc.updateProjectRequestStatus).toHaveBeenCalledWith('r1', { status: 'approved', reviewNotes: '' });
  });

  it('shows the error state with Try again', async () => {
    svc.getAdminProjectRequests.mockRejectedValue(new Error('boom'));
    render(<MemoryRouter><ProjectRequestsManagementPage /></MemoryRouter>);
    expect(await screen.findByRole('button', { name: /Try again/i })).toBeTruthy();
  });
});

describe('Project request details (C-072)', () => {
  beforeEach(() => { Object.values(svc).forEach((f) => f.mockReset()); getTransactions.mockReset(); });
  const open = () => render(
    <MemoryRouter initialEntries={['/admin/project-requests/r1']}>
      <Routes><Route path="/admin/project-requests/:id" element={<ProjectRequestDetailsPage />} /></Routes>
    </MemoryRouter>,
  );

  it('shows the brief, a cedi budget and the matching deposit', async () => {
    svc.getProjectRequestById.mockResolvedValue(yaw);
    getTransactions.mockResolvedValue({ data: { data: [
      { reference: 'ZT-OTHER', paymentType: 'project', projectTitle: 'Something else', studentEmail: 'yaw.test@example.com', status: 'completed', amount: 5 },
      { reference: 'ZT-1', paymentType: 'project', projectTitle: 'PubFlow', studentEmail: 'yaw.test@example.com', status: 'completed', amount: 12180.5, depositAmount: 12000, processingFee: 180.5, balanceDue: 8000, paidAt: '2026-12-18T03:19:00Z' },
    ] } });
    open();
    expect(await screen.findByRole('heading', { name: 'PubFlow' })).toBeTruthy();
    expect(screen.getByText('GHS 20,000')).toBeTruthy();
    expect((await screen.findAllByText('Deposit paid')).length).toBe(2); // payment card + progress step
    expect(screen.getByText('GHS 8,000.00')).toBeTruthy();
    expect(screen.getByText('ZT-1')).toBeTruthy();
    expect(getTransactions).toHaveBeenCalledWith({ search: 'yaw.test@example.com', limit: 100 });
  });

  it('says when no deposit was paid', async () => {
    svc.getProjectRequestById.mockResolvedValue(yaw);
    getTransactions.mockResolvedValue({ data: { data: [] } });
    open();
    expect(await screen.findByText('No deposit has been paid for this request yet.')).toBeTruthy();
  });

  it('shows not found for a deleted request', async () => {
    svc.getProjectRequestById.mockRejectedValue(Object.assign(new Error('nf'), { response: { status: 404 } }));
    open();
    expect(await screen.findByText('Request not found')).toBeTruthy();
  });
});
