import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../../components/TrainingLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../components/pages/training/TrainingBreadcrumb', () => ({ default: () => null }));
vi.mock('../../../components/pages/home/NewsletterHero', () => ({ default: () => null }));
vi.mock('../../../hooks/useSEO', () => ({ default: () => {} }));
vi.mock('../../../services/trainingService', () => ({ default: { getCourse: () => Promise.resolve({ id: 'c1', title: 'Python', price: 'GHS 100', isExpired: false }) } }));
const pay = vi.hoisted(() => ({ initializePayment: vi.fn(), verifyPayment: vi.fn() }));
vi.mock('../../../services/paymentService', () => ({ default: pay }));

import PaymentPage from './PaymentPage';
import PaymentVerificationPage from './PaymentVerificationPage';
import { savePendingApplication } from '../../../utils/pendingApplication';

const open = (entry) => render(
  <MemoryRouter initialEntries={[entry]}>
    <Routes>
      <Route path="/training/payment/verify" element={<PaymentVerificationPage />} />
      <Route path="/training/payment/:courseId" element={<PaymentPage />} />
      <Route path="/training/course/:courseId/apply" element={<div>application form</div>} />
    </Routes>
  </MemoryRouter>
);
const applicant = { courseId: 'c1', applicationId: 'a1', name: 'Yaw Test', email: 'yaw.test@example.com', phone: '+233200000000' };

describe('Course payment straight after applying (C-108)', () => {
  beforeEach(() => { sessionStorage.clear(); pay.initializePayment.mockReset(); pay.verifyPayment.mockReset(); window.alert = vi.fn(); });

  it('sends someone who has not applied to the form', async () => {
    open('/training/payment/c1');
    expect(await screen.findByText('application form')).toBeTruthy();
  });

  it('sends someone who waited too long back to the form', async () => {
    pay.initializePayment.mockRejectedValue({ response: { data: { error: { code: 'APPLICATION_TIMED_OUT', message: 'Please apply again' } } } });
    const { container } = open({ pathname: '/training/payment/c1', state: applicant });
    await screen.findByText(/Pay now to complete your application/);
    fireEvent.submit(container.querySelector('form'));
    expect(await screen.findByText('application form')).toBeTruthy();
    expect(pay.initializePayment.mock.calls[0][0]).toMatchObject({ courseId: 'c1', applicationId: 'a1' });
  });

  it('after a failed payment, returns to payment with the same application', async () => {
    savePendingApplication(applicant);
    pay.verifyPayment.mockResolvedValue({ status: 'failed', reference: 'ZT-1' });
    open('/training/payment/verify?reference=ZT-1');
    fireEvent.click(await screen.findByRole('link', { name: /Try paying again/ }));
    expect(await screen.findByDisplayValue('yaw.test@example.com')).toBeTruthy();
  });
});
