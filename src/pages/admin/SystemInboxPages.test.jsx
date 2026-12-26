import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const dispatched = vi.hoisted(() => []);
const state = vi.hoisted(() => ({ users: { items: [], loading: false, error: null } }));
vi.mock('react-redux', async () => (await import('../../test/reduxStub')).default(() => state, (a) => { dispatched.push(a); return { unwrap: () => Promise.resolve() }; }));
vi.mock('../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../components/admin/common/ActivityPanel', () => ({ default: () => null }));
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: 'super_admin', userPermissions: [] }) }));
const inquirySvc = vi.hoisted(() => ({ getInquiries: vi.fn(), deleteInquiry: vi.fn(), setStatus: vi.fn() }));
vi.mock('../../services/contactInquiryService', () => ({ default: inquirySvc }));
const partnerSvc = vi.hoisted(() => ({ getAdminPartnerships: vi.fn(), updatePartnershipStatus: vi.fn(), deletePartnership: vi.fn() }));
vi.mock('../../services/partnersService', () => ({ default: partnerSvc }));

import ContactInquiriesPage from './contact-inquiries/ContactInquiriesPage';
import PartnershipsManagementPage from './partnerships/PartnershipsManagementPage';
import UsersPage from './users/UsersPage';

const confirmOf = () => dispatched.find((a) => a.type?.includes('openConfirmDialog'))?.payload;

describe('Contact inquiries (C-073)', () => {
  beforeEach(() => { dispatched.length = 0; Object.values(inquirySvc).forEach((f) => f.mockReset()); });

  it('deletes the message that was chosen (old page deleted nothing)', async () => {
    inquirySvc.getInquiries.mockResolvedValue({ data: [{ id: 'q1', name: 'Kofi Test', email: 'kofi.test@example.com', subject: 'general', message: 'Hi', status: 'new', createdAt: '2026-12-18T08:00:00Z' }] });
    inquirySvc.deleteInquiry.mockResolvedValue({});
    render(<MemoryRouter><ContactInquiriesPage /></MemoryRouter>);
    expect(await screen.findByText('Kofi Test')).toBeTruthy();
    expect(screen.getByText('General question')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Actions for the message from Kofi Test/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    await confirmOf().onConfirm();
    expect(inquirySvc.deleteInquiry).toHaveBeenCalledWith('q1');
  });
});

describe('Partnership applications (C-073)', () => {
  beforeEach(() => { dispatched.length = 0; Object.values(partnerSvc).forEach((f) => f.mockReset()); });

  it('offers Approve only for applications not yet approved', async () => {
    partnerSvc.getAdminPartnerships.mockResolvedValue({ data: [
      { id: 'a1', organizationName: 'Test Academy', organizationType: 'educational', status: 'pending', contactName: 'Ama Test', email: 'ama.test@example.com', createdAt: '2026-12-18T08:00:00Z' },
      { id: 'a2', organizationName: 'Test Bank', organizationType: 'corporate', status: 'approved', contactName: 'Esi Test', email: 'esi.test@example.com', createdAt: '2026-12-10T08:00:00Z' },
    ] });
    partnerSvc.updatePartnershipStatus.mockResolvedValue({});
    render(<MemoryRouter><PartnershipsManagementPage /></MemoryRouter>);
    expect(await screen.findByText('Test Academy')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Approve' })).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /Actions for Test Bank/ }));
    expect(screen.queryByRole('menuitem', { name: 'Approve' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(partnerSvc.updatePartnershipStatus).toHaveBeenCalledWith('a1', 'approved', '');
  });
});

describe('Administrators (C-073)', () => {
  it('hides the super admin, uses the real last sign-in and has no fake KYC review', () => {
    state.users.items = [
      { id: 's', name: 'Yaw Test', email: 'yaw.test@example.com', role: 'super_admin' },
      { id: 'u1', name: 'Ama Test', email: 'ama.test@example.com', role: 'admin', department: 'Media', accountStatus: 'active', kycStatus: 'pending', lastLogin: '2026-12-18T08:02:00' },
    ];
    render(<MemoryRouter><UsersPage /></MemoryRouter>);
    expect(screen.queryByText('Yaw Test')).toBeNull();
    expect(screen.getAllByText('Ama Test').length).toBeGreaterThan(0); // table + phone list
    expect(screen.getByText('18 Dec, 08:02')).toBeTruthy();
    expect(screen.queryByText(/Mockland|Wallaby|Face Match/i)).toBeNull();
  });
});
