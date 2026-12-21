/**
 * Project deposit paid - receipt page (C-068 redesign).
 */
import React from 'react';
import { CalendarCheck, ClipboardList, Rocket } from 'lucide-react';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import useSEO from '../../../hooks/useSEO';
import PaymentReceipt from '../../../components/payments/PaymentReceipt';
import PaymentStatus from '../../../components/payments/PaymentStatus';
import usePaymentResult from '../../../hooks/usePaymentResult';

const pretty = (s) => String(s || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const fmtDate = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null);

const ProjectPaymentSuccessPage = () => {
  const { result: state, loading, error, missing } = usePaymentResult();

  useSEO({
    title: 'Payment Successful',
    description: 'Your project deposit has been received. Our team will be in touch shortly.',
    url: '/projects/payment-success',
  });

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <Navbar />
      <main>
        {loading ? (
          <PaymentStatus tone="loading" title="Loading your receipt" message="Getting your payment details from our records." helpTo="/contact" />
        ) : error || missing ? (
          <PaymentStatus
            tone="error"
            title="We couldn't show your receipt here"
            message={missing
              ? 'This page has no payment details. If you have paid, your receipt is in your email.'
              : "Your payment may still be fine. Check your email for the receipt, or contact us with the reference."}
            actions={[{ label: 'Back to home', to: '/', primary: true }, { label: 'Contact us', to: '/contact' }]}
            helpTo="/contact"
          />
        ) : (
          <PaymentReceipt
            kicker="Your project deposit has been confirmed."
            payerName={state.applicantName}
            amount={state.amount}
            reference={state.reference}
            details={[
              { label: 'Project', value: state.projectTitle },
              { label: 'Package', value: state.projectType ? pretty(state.projectType) : null },
              { label: 'Payment method', value: state.paymentMethod ? pretty(state.paymentMethod) : null },
              { label: 'Date paid', value: fmtDate(state.paidAt) },
            ]}
            breakdown={[
              { label: 'Deposit', note: '60% of the project budget', amount: state.depositAmount },
              { label: 'Processing fee', note: '1.5% + GHS 0.50', amount: state.processingFee },
              { label: 'Total paid', amount: state.amount, tone: 'total' },
              { label: 'Balance due later', note: '40% of the project budget', amount: state.balanceDue, tone: 'due' },
            ]}
            email={state.applicantEmail}
            nextSteps={[
              { icon: ClipboardList, title: 'Project review', text: 'Our team reviews your requirements within 1–2 business days.' },
              { icon: CalendarCheck, title: 'First meeting', text: 'We contact you to agree the scope, timeline and technical details.' },
              { icon: Rocket, title: 'Development starts', text: 'Once agreed, we build with regular progress updates.' },
            ]}
            primary={{ label: 'View our projects', to: '/projects' }}
            secondary={{ label: 'Back to home', to: '/' }}
            helpTo="/contact"
          />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProjectPaymentSuccessPage;
