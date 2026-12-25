/**
 * Paystack sends the payer here after paying (/payment/verify and /training/payment/verify).
 * Confirms the payment with our API, then opens the course or project receipt (C-068, C-071).
 * One menu bar: the main site adds its own on /payment/verify; only the training address uses TrainingLayout.
 */
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import TrainingLayout from '../../../components/TrainingLayout';
import PaymentStatus from '../../../components/payments/PaymentStatus';
import paymentService from '../../../services/paymentService';
import useSEO from '../../../hooks/useSEO';
import { isProjectPaymentResult } from '../../../utils/paymentCallback';
import { clearPendingApplication, readPendingApplication } from '../../../utils/pendingApplication';

const PAID = ['success', 'completed'];

const PaymentVerificationPage = () => {
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying | success | failed | error
  const [details, setDetails] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const started = useRef(false);

  useSEO({ title: 'Confirming your payment', description: 'Please wait while we confirm your payment.', url: '/payment/verify' });

  const reference = searchParams.get('reference') || searchParams.get('trxref') || sessionStorage.getItem('payment_reference');

  useEffect(() => {
    if (started.current && attempt === 0) return; // React strict mode runs effects twice in development
    started.current = true;
    if (!reference) { setStatus('error'); return; }
    setStatus('verifying');
    const storedProjectId = sessionStorage.getItem('payment_project_id');

    paymentService.verifyPayment(reference)
      .then((response) => {
        const d = response?.data || response || {};
        const ok = PAID.includes(String(d.status || response?.status || '').toLowerCase()) || response?.success === true;
        setDetails(d);
        if (!ok) { setStatus('failed'); return; }
        setStatus('success');
        sessionStorage.removeItem('payment_reference');
        sessionStorage.removeItem('payment_course_id');
        sessionStorage.removeItem('payment_project_id');
        clearPendingApplication();

        const project = isProjectPaymentResult(d, storedProjectId);
        const state = {
          reference: d.reference || reference,
          amount: d.amount,
          depositAmount: d.depositAmount,
          processingFee: d.processingFee,
          balanceDue: d.balanceDue,
          paymentPhase: d.paymentPhase,
          paidAt: d.paidAt,
          status: d.status,
          paymentMethod: d.paymentMethod || d.channel || null,
          applicantName: d.studentName,
          applicantEmail: d.studentEmail,
          ...(project
            ? { projectTitle: d.projectTitle, projectType: d.projectType }
            : { courseTitle: d.courseTitle || d.metadata?.courseName }),
        };
        // The reference also goes in the address, so the receipt survives a reload (C-071).
        const to = `${project ? '/projects/payment-success' : '/training/payment-success'}?reference=${encodeURIComponent(state.reference)}`;
        setTimeout(() => navigate(to, { state, replace: true }), 1200);
      })
      .catch(() => setStatus('error'));
  }, [reference, attempt, navigate]);

  const isProject = details ? isProjectPaymentResult(details, null) : false;
  const steps = (s) => [
    { label: 'Payment received by Paystack', state: 'done' },
    { label: 'Confirming with Zyra Tech Hub', state: s === 'verifying' ? 'active' : 'done' },
    { label: 'Preparing your receipt', state: s === 'success' ? 'active' : 'waiting' },
  ];

  // C-108: back to the payment page with the same application, instead of a dead end
  const pending = readPendingApplication();

  let body;
  if (status === 'verifying' || status === 'success') {
    body = (
      <PaymentStatus
        tone={status === 'success' ? 'success' : 'loading'}
        title={status === 'success' ? 'Payment confirmed' : 'Confirming your payment'}
        message={status === 'success'
          ? (isProject ? 'Your project deposit is confirmed. Opening your receipt…' : 'Your course payment is confirmed. Opening your receipt…')
          : 'This takes a few seconds. Please keep this page open.'}
        reference={reference}
        steps={steps(status)}
      />
    );
  } else if (status === 'failed') {
    body = (
      <PaymentStatus
        tone="failed"
        title="Payment not completed"
        message="Paystack did not confirm this payment, so no deposit or fee was recorded. If money left your account, contact us with the reference and we will check it."
        reference={reference}
        actions={[
          ...(pending ? [{ label: 'Try paying again', to: `/training/payment/${pending.courseId}`, primary: true }] : []),
          { label: 'Check again', onClick: () => setAttempt((n) => n + 1), primary: !pending },
          ...(pending ? [] : [{ label: 'Contact us', to: '/contact' }]),
        ]}
      />
    );
  } else {
    body = (
      <PaymentStatus
        tone="error"
        title="We couldn't confirm your payment yet"
        message={reference
          ? 'Your payment may still be fine; we could not reach our server. Check again in a moment, or look for the receipt in your email.'
          : 'This page has no payment reference. If you have paid, your receipt is in your email.'}
        reference={reference}
        actions={reference
          ? [{ label: 'Check again', onClick: () => setAttempt((n) => n + 1), primary: true }, { label: 'Contact us', to: '/contact' }]
          : [{ label: 'Back to home', to: '/', primary: true }, { label: 'Contact us', to: '/contact' }]}
      />
    );
  }

  return pathname.startsWith('/training') ? <TrainingLayout>{body}</TrainingLayout> : body;
};

export default PaymentVerificationPage;
