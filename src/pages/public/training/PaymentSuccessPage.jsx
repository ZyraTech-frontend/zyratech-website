/**
 * Course payment - receipt page (C-068 redesign).
 */
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, MailCheck, UsersRound } from 'lucide-react';
import TrainingLayout from '../../../components/TrainingLayout';
import useSEO from '../../../hooks/useSEO';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import PaymentReceipt from '../../../components/payments/PaymentReceipt';
import PaymentStatus from '../../../components/payments/PaymentStatus';
import usePaymentResult from '../../../hooks/usePaymentResult';
import { formatPaidAmount } from '../../../utils/paymentCallback';
import { FUNNEL_EVENTS, trackFunnel } from '../../../utils/funnelEvents';

const pretty = (s) => String(s || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const fmtDate = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null);

const TrainingPaymentSuccessPage = () => {
  const navigate = useNavigate();
  const { result: state, loading, error, missing } = usePaymentResult();

  useSEO({
    title: 'Payment Successful',
    description: 'Your training program payment has been processed successfully. Welcome to Zyra Tech Hub!',
    url: '/training/payment-success',
  });

  const courseTitle = state.courseTitle || 'Training course';

  // GA4 funnel (C-089): one 'payment_success' per receipt, only when the receipt really loaded
  const receiptKey = state.reference || state.transactionId || '';
  useEffect(() => {
    if (loading || error || missing || !receiptKey) return;
    try {
      const k = `zt_paid_${receiptKey}`;
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, '1');
    } catch { /* storage unavailable: send anyway */ }
    trackFunnel(FUNNEL_EVENTS.paid, { course_title: courseTitle });
  }, [loading, error, missing, receiptKey, courseTitle]);
  const applicantName = state.applicantName || '';
  const reference = state.reference || state.transactionId || null;
  const fee = Number(state.processingFee);

  return (
    <TrainingLayout>
      {loading ? (
        <PaymentStatus tone="loading" title="Loading your receipt" message="Getting your payment details from our records." helpTo="/training/contact" />
      ) : error || missing ? (
        <PaymentStatus
          tone="error"
          title="We couldn't show your receipt here"
          message={missing
            ? 'This page has no payment details. If you have paid, your receipt is in your email.'
            : "Your payment may still be fine. Check your email for the receipt, or contact us with the reference."}
          actions={[{ label: 'Back to home', to: '/', primary: true }, { label: 'Contact us', to: '/training/contact' }]}
          helpTo="/training/contact"
        />
      ) : (
        <PaymentReceipt
          kicker="Your course payment has been confirmed."
          payerName={applicantName}
          amount={state.amount}
          reference={reference}
          details={[
            { label: 'Course', value: courseTitle },
            { label: 'Student', value: applicantName || null },
            { label: 'Payment method', value: state.paymentMethod ? pretty(state.paymentMethod) : null },
            { label: 'Date paid', value: fmtDate(state.paidAt) },
          ]}
          breakdown={Number.isFinite(fee) && fee > 0 ? [
            { label: 'Course fee', amount: Number(state.amount) - fee },
            { label: 'Processing fee', note: '1.5% + GHS 0.50', amount: fee },
            { label: 'Total paid', amount: state.amount, tone: 'total' },
          ] : [{ label: 'Total paid', amount: state.amount, tone: 'total' }]}
          email={state.applicantEmail}
          nextSteps={[
            { icon: MailCheck, title: 'Check your email', text: 'Your receipt and enrollment details are in your inbox.' },
            { icon: CalendarDays, title: 'Mark your calendar', text: 'You will receive your cohort schedule and start date within 24 hours.' },
            { icon: UsersRound, title: 'Join your cohort', text: "We add you to your cohort's group for updates and networking." },
          ]}
          primary={{
            label: 'View application status',
            onClick: () => navigate('/training/application-success', {
              state: { courseTitle, applicantName, amount: formatPaidAmount(state.amount), transactionId: reference },
            }),
          }}
          secondary={{ label: 'Browse more courses', to: '/training/programs' }}
          helpTo="/training/contact"
        />
      )}
      <NewsletterHero />
    </TrainingLayout>
  );
};

export default TrainingPaymentSuccessPage;
