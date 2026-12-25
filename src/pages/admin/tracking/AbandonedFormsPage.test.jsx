import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const dispatch = vi.hoisted(() => vi.fn());
vi.mock('react-redux', () => ({ useDispatch: () => dispatch }));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../services/applicationDraftService', () => ({ default: { list: vi.fn(), sendReminder: vi.fn() } }));

import service from '../../../services/applicationDraftService';
import AbandonedFormsPage from './AbandonedFormsPage';

const ago = (h) => new Date(Date.now() - h * 3600000).toISOString();
const row = (id, over) => ({ id, courseId: 'c1', courseTitle: 'Python Full Course', email: `${id}.test@example.com`, name: null, step: 'background', status: 'pending', emailsSent: 0, lastEmailAt: null, createdAt: ago(50), updatedAt: ago(48), ...over });
const data = {
  items: [row('yaw', { name: 'Yaw Test' }), row('ama', { name: 'Ama Test', status: 'contacted', emailsSent: 3, lastEmailAt: ago(30) }), row('kofi', { status: 'recovered' }), row('esi', { name: 'Esi Test', updatedAt: ago(0.1) })],
  stats: { total: 4, pending: 2, contacted: 1, recovered: 1, expired: 0, recoveryRate: 100 },
};
const show = async () => { render(<MemoryRouter><AbandonedFormsPage /></MemoryRouter>); await screen.findByText('Yaw Test'); };
const openRow = (text) => { fireEvent.click(screen.getByText(text)); return within(screen.getByRole('dialog')); };

describe('Abandoned forms (C-088)', () => {
  beforeEach(() => { vi.clearAllMocks(); service.list.mockResolvedValue(data); });

  it('shows real people and an honest finished share, with no sample banner', async () => {
    await show();
    expect(screen.queryByRole('note')).toBeNull();
    expect(screen.getByText('25% of saved forms')).toBeTruthy();
    expect(screen.getAllByText('Last step saved: Background')).toHaveLength(4);
    expect(screen.getByText('kofi.test@example.com')).toBeTruthy();
  });

  it('filters by status and search', async () => {
    await show();
    fireEvent.click(screen.getByRole('tab', { name: /Finished/ }));
    expect(screen.queryByText('Yaw Test')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'ama' } });
    expect(screen.getByText('Ama Test')).toBeTruthy();
    expect(screen.queryByText('Yaw Test')).toBeNull();
  });

  it('sends one reminder, then reloads', async () => {
    service.sendReminder.mockResolvedValue({});
    await show();
    const button = openRow('Yaw Test').getByRole('button', { name: 'Send reminder' });
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(service.list).toHaveBeenCalledTimes(2));
    expect(service.sendReminder).toHaveBeenCalledTimes(1);
    expect(service.sendReminder).toHaveBeenCalledWith('yaw');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('keeps the box open and says why when sending fails', async () => {
    service.sendReminder.mockRejectedValue({ userMessage: "Couldn't send the email - please try again" });
    await show();
    const box = openRow('Yaw Test');
    fireEvent.click(box.getByRole('button', { name: 'Send reminder' }));
    expect((await box.findByRole('alert')).textContent).toMatch(/try again/);
  });

  it.each([['Ama Test', /All 3 reminders/], ['kofi.test@example.com', /finished their application/]])('cannot remind %s', async (name, reason) => {
    await show();
    const box = openRow(name);
    expect(box.getByText(reason)).toBeTruthy();
    expect(box.queryByRole('button', { name: 'Send reminder' })).toBeNull();
  });

  it('warns when someone may still be filling in the form', async () => {
    await show();
    expect(openRow('Esi Test').getByText(/may still be filling/)).toBeTruthy();
  });

  it('empty and error states', async () => {
    service.list.mockResolvedValueOnce({ items: [], stats: {} });
    const { unmount } = render(<MemoryRouter><AbandonedFormsPage /></MemoryRouter>);
    expect(await screen.findByText(/No unfinished applications/)).toBeTruthy();
    unmount();
    service.list.mockRejectedValueOnce(new Error('down'));
    render(<MemoryRouter><AbandonedFormsPage /></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /Try again/i }));
    expect(await screen.findByText('Yaw Test')).toBeTruthy();
  });
});
