import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../components/Navbar', () => ({ default: () => null }));
vi.mock('../../../components/Footer', () => ({ default: () => null }));
vi.mock('../../../hooks/useSEO', () => ({ default: () => {} }));
const verifyPayment = vi.fn();
vi.mock('../../../services/paymentService', () => ({ default: { verifyPayment: (...a) => verifyPayment(...a) } }));

import ProjectPaymentSuccessPage from './ProjectPaymentSuccessPage';

const at = (entry) => render(<MemoryRouter initialEntries={[entry]}><ProjectPaymentSuccessPage /></MemoryRouter>);

describe('ProjectPaymentSuccessPage (C-071)', () => {
  beforeEach(() => verifyPayment.mockReset());

  it('does not crash when the browser gives no payment details', () => {
    at({ pathname: '/projects/payment-success', state: null });
    expect(screen.getByText("We couldn't show your receipt here")).toBeTruthy();
  });

  it('loads the payment from ?reference= after a reload', async () => {
    verifyPayment.mockResolvedValue({ reference: 'ZT-1', amount: 1827.5, depositAmount: 1800, processingFee: 27.5, balanceDue: 1200, studentName: 'Yaw Test', studentEmail: 'yaw.test@example.com', projectTitle: 'CustoCare AI', status: 'completed' });
    at('/projects/payment-success?reference=ZT-1');
    expect(await screen.findByText('CustoCare AI')).toBeTruthy();
    expect(screen.getByText('GHS 1,800.00')).toBeTruthy();
    expect(verifyPayment).toHaveBeenCalledWith('ZT-1');
  });

  it('uses the details handed over by the verify page', () => {
    at({ pathname: '/projects/payment-success', state: { reference: 'ZT-2', amount: 100, projectTitle: 'Site', applicantName: 'Ama Test' } });
    expect(screen.getByText('Site')).toBeTruthy();
    expect(verifyPayment).not.toHaveBeenCalled();
  });
});
