/**
 * Course payment - receipt page (C-068 redesign).
 */
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, MailCheck, UsersRound } from 'lucide-react';
import TrainingLayout from '../../../components/TrainingLayout';
import useSEO from '../../../hooks/useSEO';
import NewsletterHero from '../../../components/pages/home/NewsletterHero';
import PaymentReceipt from '../../../components/payments/PaymentReceipt';
import { formatPaidAmount } from '../../../utils/paymentCallback';

const pretty = (s) => String(s || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const fmtDate = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null);

const TrainingPaymentSuccessPage = () => {
  const navigate = useNavigate();
  const { state = {} } = useLocation();

  useSEO({
    title: 'Payment Successful',
    description: 'Your training program payment has been processed successfully. Welcome to Zyra Tech Hub!',
    url: '/training/payment-success',
  });

  const courseTitle = state.courseTitle || 'Training course';
  const applicantName = state.applicantName || '';
  const reference = state.reference || state.transactionId || null;
  const fee = Number(state.processingFee);

  return (
    <TrainingLayout>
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
      <NewsletterHero />
    </TrainingLayout>
  );
};

export default TrainingPaymentSuccessPage;
