import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-redux', () => ({ useDispatch: () => () => {} }));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: 'super_admin', userPermissions: [] }) }));
const pay = vi.hoisted(() => ({ list: [], counts: {}, refundCalls: [] }));
vi.mock('../../../services/paymentService', () => ({
  default: {
    getTransactions: (params) => Promise.resolve(params.limit === 1
      ? { data: { data: [], pagination: { total: pay.counts[params.status || 'all'] ?? 0 } } }
      : { data: { data: pay.list, pagination: { total: pay.list.length } } }),
    refundPayment: (ref, body) => { pay.refundCalls.push([ref, body]); return Promise.resolve({ status: 'success' }); },
    exportTransactionsCSV: () => Promise.resolve(),
    downloadReceipt: () => Promise.resolve(),
  },
}));
vi.mock('../../../services/dashboardService', () => ({
  default: { getAnalyticsDashboard: () => Promise.resolve({ totalRevenue: 148327.31, revenueBySource: { training: 61890.01, projects: 86437.3 } }) },
}));

import PaymentsManagementPage from './PaymentsManagementPage';

describe('Payments list (C-075)', () => {
  beforeEach(() => {
    pay.list = [{ reference: 'ZT-1', studentName: 'Yaw Test', studentEmail: 'yaw.test@example.com', projectTitle: 'PubFlow', paymentType: 'project', amount: 12180.5, status: 'completed', paymentMethod: 'mobile_money', paidAt: '2026-12-18T03:19:00Z' }];
    pay.counts = { all: 73, completed: 60, pending: 9, failed: 3, refunded: 1 };
    pay.refundCalls = [];
  });

  it('shows totals from the API, not from the rows on screen', async () => {
    render(<MemoryRouter><PaymentsManagementPage /></MemoryRouter>);
    expect((await screen.findAllByText('Yaw Test')).length).toBeGreaterThan(0);
    expect(await screen.findByText('148,327')).toBeTruthy();
    expect(screen.getByText('82% of all payments')).toBeTruthy();
    expect(screen.getByRole('tab', { name: /All\s*73/ })).toBeTruthy();
  });

  it('asks the refund reason in a dialog and sends it', async () => {
    const prompt = vi.spyOn(window, 'prompt');
    render(<MemoryRouter><PaymentsManagementPage /></MemoryRouter>);
    await screen.findAllByText('Yaw Test');
    fireEvent.click(screen.getAllByRole('button', { name: 'Actions for ZT-1' })[0]);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Refund' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByRole('textbox'), { target: { value: 'Course cancelled' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Refund payment/ }));
    await vi.waitFor(() => expect(pay.refundCalls).toEqual([['ZT-1', { reason: 'Course cancelled' }]]));
    expect(prompt).not.toHaveBeenCalled();
  });

  it('opens the refunds to send from an alert, and says when there are none (C-141)', async () => {
    pay.counts = { ...pay.counts, refund_due: 2 };
    pay.list = [{ ...pay.list[0], refundDue: true }];
    render(<MemoryRouter initialEntries={['/admin/payments']}><PaymentsManagementPage /></MemoryRouter>);
    expect(await screen.findByText('2 refunds to send')).toBeTruthy();
    expect(screen.getAllByText('Refund needed').length).toBeGreaterThan(1);
    pay.list = [];
    fireEvent.click(screen.getByRole('button', { name: 'Show them' }));
    expect(await screen.findByText(/No refunds to send/)).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Refund needed/ }).getAttribute('aria-selected')).toBe('true');
  });
});
