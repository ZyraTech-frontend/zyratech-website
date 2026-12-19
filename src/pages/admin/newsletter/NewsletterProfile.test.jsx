import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const box = vi.hoisted(() => ({ sent: [], role: 'admin', perms: ['content'], user: null }));
vi.mock('react-redux', () => ({
  useDispatch: () => (a) => {
    box.sent.push(a);
    if (String(a?.type || '').includes('openConfirmDialog')) a.payload?.onConfirm?.();
    return { unwrap: () => Promise.resolve({}) };
  },
}));
vi.mock('../../../store/slices/authSlice', () => ({
  verifySession: () => ({ type: 'verifySession' }),
  updateUserProfile: (x) => ({ type: 'updateUserProfile', x }),
  uploadUserAvatar: (x) => ({ type: 'uploadUserAvatar', x }),
  changePassword: (x) => ({ type: 'changePassword', x }),
}));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: box.role, userPermissions: box.perms, user: box.user }) }));

const svc = vi.hoisted(() => ({ pages: [], statusCalls: [], sends: [], tplError: null, sessions: [], revoked: [] }));
vi.mock('../../../services/newsletterService', () => {
  const s = {
    getSubscribers: (page) => Promise.resolve(svc.pages[page - 1] || { data: [], pagination: { totalPages: svc.pages.length } }),
    setStatus: (id, st) => { svc.statusCalls.push([id, st]); return Promise.resolve({}); },
    getCampaigns: () => Promise.resolve([{ id: 'c1', subject: 'November news', status: 'sent', sentAt: '2026-11-30T10:00:00Z', totalRecipients: 2, successfulSends: 2, failedSends: 0 }]),
    sendNewsletter: (...a) => { svc.sends.push(a); return Promise.resolve({ totalRecipients: 101 }); },
  };
  s.getAllSubscribers = async () => {
    const all = [];
    for (let p = 1; p <= 20; p += 1) {
      const { data, pagination } = await s.getSubscribers(p);
      all.push(...data);
      if (p >= (pagination?.totalPages || 1)) break;
    }
    return all;
  };
  return { default: s };
});
vi.mock('../../../services/emailService', () => ({
  getAllEmailTemplates: () => (svc.tplError ? Promise.reject(svc.tplError) : Promise.resolve([])),
  createEmailTemplate: vi.fn(), updateEmailTemplate: vi.fn(), deleteEmailTemplate: vi.fn(), toggleEmailTemplate: vi.fn(),
}));
vi.mock('../../../services/authService', () => ({
  default: {
    getActiveSessions: () => Promise.resolve(svc.sessions),
    revokeSession: (id) => { svc.revoked.push(id); return Promise.resolve({}); },
    revokeAllSessions: () => Promise.resolve({}),
  },
}));
vi.mock('../../../services/activityLogService', () => ({ default: { getLogs: () => Promise.resolve({ logs: [] }) } }));

import NewsletterManagementPage from './NewsletterManagementPage';
import NewsletterTemplatesPage from './NewsletterTemplatesPage';
import AdminProfilePage from '../profile/AdminProfilePage';

const sub = (i, extra = {}) => ({ id: `s${i}`, email: `person${i}.test@example.com`, name: null, status: 'subscribed', createdAt: '2026-11-01T10:00:00Z', ...extra });

describe('Newsletter (C-082)', () => {
  beforeEach(() => {
    box.sent = []; box.role = 'admin'; box.perms = ['content'];
    svc.statusCalls = []; svc.sends = []; svc.tplError = null;
    // 101 subscribed + 1 unsubscribed over two pages: counts must include both pages
    const all = [...Array.from({ length: 101 }, (_, i) => sub(i)), sub(200, { status: 'unsubscribed' })];
    svc.pages = [
      { data: all.slice(0, 100), pagination: { totalPages: 2 } },
      { data: all.slice(100), pagination: { totalPages: 2 } },
    ];
  });

  it('counts every subscriber, and an admin with the Content permission can write a newsletter', async () => {
    render(<MemoryRouter><NewsletterManagementPage /></MemoryRouter>);
    expect(await screen.findByRole('tab', { name: /Subscribed\s*101/ })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Unsubscribed\s*1/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Write a newsletter/ }).disabled).toBe(false);
  });

  it('writes, reviews and sends; the message is escaped', async () => {
    render(<MemoryRouter><NewsletterManagementPage /></MemoryRouter>);
    await screen.findByRole('tab', { name: /Subscribed\s*101/ });
    fireEvent.click(screen.getByRole('button', { name: /Write a newsletter/ }));
    fireEvent.click(screen.getByRole('button', { name: /Review and send/ }));
    expect(screen.getByText('Add a subject line')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Subject line'), { target: { value: 'December news' } });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello <script>x</script>' } });
    fireEvent.click(screen.getByRole('button', { name: /Review and send/ }));
    fireEvent.click(screen.getByRole('button', { name: /Send to 101 people/ }));
    await waitFor(() => expect(svc.sends).toHaveLength(1));
    const [subject, html, plain] = svc.sends[0];
    expect(subject).toBe('December news');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(plain).toBe('Hello <script>x</script>');
  });

  it('unsubscribes a person through the API (the old trash button did nothing)', async () => {
    render(<MemoryRouter><NewsletterManagementPage /></MemoryRouter>);
    await screen.findByRole('tab', { name: /Subscribed\s*101/ });
    const table = screen.getByRole('table');
    fireEvent.click(within(table).getAllByRole('button', { name: /Actions for/ })[0]);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Unsubscribe' }));
    await waitFor(() => expect(svc.statusCalls[0][1]).toBe('unsubscribed'));
  });

  it('templates page explains the Settings permission instead of failing', async () => {
    svc.tplError = { response: { status: 403 } };
    render(<MemoryRouter><NewsletterTemplatesPage /></MemoryRouter>);
    expect(await screen.findByText(/Templates need the Settings or Content permission/)).toBeTruthy();
  });
});

describe('My profile (C-082)', () => {
  beforeEach(() => {
    box.sent = []; box.role = 'admin'; box.perms = [];
    box.user = { id: 'u1', firstName: 'Ama', lastName: 'Test', email: 'ama.test@example.com', role: 'admin', accountStatus: 'active', kycStatus: 'verified', department: null, location: null };
    svc.sessions = [
      { id: 'x1', userAgent: navigator.userAgent, ipAddress: '10.0.0.1', updatedAt: new Date().toISOString() },
      { id: 'x2', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1', ipAddress: '10.0.0.2', updatedAt: '2026-12-01T10:00:00Z' },
    ];
    svc.revoked = [];
  });

  it('shows no made-up team or city', () => {
    render(<MemoryRouter><AdminProfilePage /></MemoryRouter>);
    expect(screen.getByLabelText('Team').value).toBe('Not set');
    expect(screen.getByLabelText('City').value).toBe('');
    expect(screen.queryByDisplayValue('Software Engineering')).toBeNull();
  });

  it('checks the same password rules as the API', () => {
    render(<MemoryRouter><AdminProfilePage /></MemoryRouter>);
    fireEvent.click(screen.getByRole('tab', { name: /Password/ }));
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'Old1234!' } });
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'nosymbol12A' } });
    fireEvent.change(screen.getByLabelText('Type the new password again'), { target: { value: 'nosymbol12A' } });
    fireEvent.click(screen.getByRole('button', { name: /Change password/ }));
    expect(screen.getByRole('alert').textContent).toMatch(/symbol/);
    expect(box.sent.find((a) => a.type === 'changePassword')).toBeUndefined();
  });

  it('lists real devices and signs one out', async () => {
    render(<MemoryRouter><AdminProfilePage /></MemoryRouter>);
    fireEvent.click(screen.getByRole('tab', { name: /Password/ }));
    expect(await screen.findByText('This browser')).toBeTruthy();
    expect(screen.getByText('Safari on iOS')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Sign out$/ }));
    await waitFor(() => expect(svc.revoked).toEqual(['x2']));
  });
});
