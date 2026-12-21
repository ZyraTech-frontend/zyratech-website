import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../../components/Navbar', () => ({ default: () => null }));
vi.mock('../../../components/Footer', () => ({ default: () => null }));
vi.mock('../../../hooks/useSEO', () => ({ default: () => {} }));
const pay = vi.hoisted(() => ({ calls: [], fail: null }));
vi.mock('../../../services/paymentService', () => ({
  default: {
    initializePayment: (data) => { pay.calls.push(data); return pay.fail ? Promise.reject(pay.fail) : Promise.resolve({ authorizationUrl: 'https://checkout.paystack.test/x', reference: 'ZT-1' }); },
  },
}));

import ProjectPaymentPage from './ProjectPaymentPage';

const open = (state) => render(
  <MemoryRouter initialEntries={[{ pathname: '/projects/payment/req1', state }]}>
    <Routes><Route path="/projects/payment/:projectRequestId" element={<ProjectPaymentPage />} /></Routes>
  </MemoryRouter>,
);
const yaw = { name: 'Yaw Test', email: 'yaw.test@example.com', phone: '+233200000000', projectTitle: 'PubFlow', projectType: 'business-projects', budget: '20000' };

describe('Project deposit page (C-074)', () => {
  beforeEach(() => { pay.calls = []; pay.fail = null; });

  it('shows the 60/40 split from the chosen amount', () => {
    open(yaw);
    expect(screen.getByText('PubFlow')).toBeTruthy();
    expect(screen.getAllByText('GHS 12,000.00').length).toBeGreaterThan(0);
    expect(screen.getByText('GHS 8,000.00')).toBeTruthy();
  });

  it('checks the email before calling the API', () => {
    open({ ...yaw, email: 'not-an-email' });
    fireEvent.click(screen.getByRole('button', { name: /Review and pay/ }));
    expect(screen.getByText(/Enter a valid email address/)).toBeTruthy();
    expect(pay.calls).toHaveLength(0);
  });

  it('shows a clear message on the page when the payment can’t start', async () => {
    pay.fail = Object.assign(new Error('busy'), { response: { data: { message: 'Payment service is busy' } } });
    open(yaw);
    fireEvent.click(screen.getByRole('button', { name: /Review and pay/ }));
    expect((await screen.findByRole('alert')).textContent).toContain('Payment service is busy');
    expect(pay.calls[0]).toMatchObject({ projectRequestId: 'req1', amount: 20000, paymentPhase: 'deposit', studentEmail: 'yaw.test@example.com' });
  });

  it('explains what to do when the request details are missing', () => {
    open(null);
    expect(screen.getByText("We couldn't find your request")).toBeTruthy();
  });
});
