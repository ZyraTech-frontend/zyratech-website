import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const t = vi.hoisted(() => ({ list: [], fail: null, sent: [] }));
vi.mock('react-redux', () => ({ useDispatch: () => () => {} }));
vi.mock('../../../services/paymentService', () => ({ default: {
  getMessages: () => (t.list ? Promise.resolve(t.list) : Promise.reject(new Error('down'))),
  sendMessage: (ref, text) => { t.sent.push([ref, text]); return t.fail ? Promise.reject(t.fail) : Promise.resolve({ id: 'new', text, by: 'Ama Test', sentAt: '2026-12-26T20:00:00Z' }); },
} }));

import PaymentMessages from './PaymentMessages';

const payment = { reference: 'ZT-1', studentName: 'Yaw Test', studentEmail: 'yaw.test@example.com' };

describe('Messages on the payment page (C-143)', () => {
  beforeEach(() => Object.assign(t, { list: [], fail: null, sent: [] }));

  it('keeps the text when sending fails, and shows the message once it went out', async () => {
    render(<PaymentMessages payment={payment} />);
    const box = screen.getByRole('textbox', { name: 'Message to Yaw Test' });
    expect(screen.getByRole('button', { name: 'Send' }).disabled).toBe(true);
    fireEvent.change(box, { target: { value: ' Hello Yaw ' } });
    t.fail = { userMessage: "The email couldn't be sent. Please try again" };
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/couldn't be sent/);
    expect(box.value).toBe(' Hello Yaw ');
    t.fail = null;
    fireEvent.click(await screen.findByRole('button', { name: 'Send' }));
    expect(await screen.findByText(/Ama Test · .* · Emailed/)).toBeTruthy();
    expect(t.sent[1]).toEqual(['ZT-1', 'Hello Yaw']);
    expect(box.value).toBe('');
  });

  it('can load the earlier messages again after an error', async () => {
    t.list = null;
    render(<PaymentMessages payment={payment} />);
    t.list = [{ id: 'a', text: 'Earlier message', by: 'Ama Test', sentAt: '2026-12-26T20:00:00Z' }];
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Earlier message')).toBeTruthy();
  });
});
