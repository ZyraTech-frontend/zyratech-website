import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const t = vi.hoisted(() => ({ answer: null, fail: null, calls: 0, said: [] }));
const send = vi.hoisted(() => (a) => { t.said.push(a.payload.message); });
vi.mock('react-redux', () => ({ useDispatch: () => send }));
vi.mock('../../../services/paymentService', () => ({ default: { getAlerts: () => { t.calls += 1; return t.fail ? Promise.reject(t.fail) : Promise.resolve(t.answer); } } }));

import MoneyBell from './MoneyBell';

const at = (m) => new Date(Date.UTC(2026, 11, 26, 10, m)).toISOString();
const paid = (n, m) => ({ id: `payment:${n}`, type: 'payment', at: at(m), name: `Payer ${n}`, title: 'Python', amount: 350, reference: `ZT-${n}` });
const out = (n, m, money) => ({ id: `rejection:${n}`, type: 'rejection', at: at(m), name: `Payer ${n}`, title: 'Python', amount: money === 'none' ? null : 350, reference: money === 'none' ? null : `ZT-${n}`, money });
const owed = (n) => ({ reference: `ZT-${n}`, name: `Payer ${n}`, title: 'Python', amount: 350, problem: null });
const settle = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });
let user = 0;
const show = async () => { const r = render(<MemoryRouter><MoneyBell userId={`u${user}`} /></MemoryRouter>); await settle(); return r; };

describe('Payment alerts bell (C-141)', () => {
  beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); user += 1; Object.assign(t, { answer: { refundsDue: [], feed: [] }, fail: null, calls: 0, said: [] }); });
  afterEach(() => vi.useRealTimers());

  it('counts refunds until they are sent, and other news until it is seen', async () => {
    t.answer = { refundsDue: [owed(2)], feed: [paid(1, 5), out(2, 4, 'due'), out(3, 3, 'none')] };
    await show();
    fireEvent.click(screen.getByRole('button', { name: 'Payment alerts, 3 to look at' }));
    expect(screen.getByRole('heading', { name: /Refund needed/ })).toBeTruthy();
    expect(screen.getByText(/Nothing was paid/)).toBeTruthy();
    expect(screen.getAllByRole('link', { name: /Payer 2/ })[0].getAttribute('href')).toBe('/admin/payments/ZT-2');
    expect(screen.getByRole('button', { name: 'Payment alerts, 1 to look at' })).toBeTruthy();
  });

  it('says on screen what arrives while they work, once', async () => {
    t.answer = { refundsDue: [], feed: [paid(1, 1)] };
    await show();
    expect(t.said).toEqual([]);
    t.answer = { refundsDue: [], feed: [paid(2, 2), paid(1, 1)] };
    await act(async () => { await vi.advanceTimersByTimeAsync(60000); });
    expect(t.said).toEqual(['Payment received: GHS 350.00 from Payer 2']);
    t.answer = { refundsDue: [owed(2)], feed: [out(2, 3, 'due'), paid(2, 2), paid(1, 1)] };
    await act(async () => { await vi.advanceTimersByTimeAsync(120000); });
    expect(t.said.slice(1)).toEqual(['Refund needed: Payer 2 was rejected after paying GHS 350.00']);
  });

  it('stops asking when nobody is there, and asks again when they come back', async () => {
    await show();
    await act(async () => { await vi.advanceTimersByTimeAsync(3 * 3600000); });
    const quiet = t.calls;
    expect(quiet).toBeLessThan(33);
    await act(async () => { fireEvent.pointerMove(window); await vi.advanceTimersByTimeAsync(0); });
    expect(t.calls).toBe(quiet + 1);
  });

  it('shows an error with Try again, and clears everything when access is taken away', async () => {
    t.fail = new Error('down');
    await show();
    fireEvent.click(screen.getByRole('button', { name: 'Payment alerts' }));
    t.fail = null; t.answer = { refundsDue: [owed(9)], feed: [] };
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await settle();
    expect(screen.getByText('Payer 9')).toBeTruthy();
    t.fail = Object.assign(new Error('no'), { response: { status: 403 } });
    await act(async () => { await vi.advanceTimersByTimeAsync(60000); });
    expect(screen.queryByText('Payer 9')).toBeNull();
  });
});
