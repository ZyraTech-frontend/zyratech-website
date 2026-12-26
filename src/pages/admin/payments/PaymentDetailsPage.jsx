/**
 * Admin payment details (C-070 redesign, same look as the admin dashboard).
 * Five states: loading (delayed skeleton), error (Try again), not found, populated, offline (global banner).
 */
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  ArrowLeft, Ban, BookOpen, Briefcase, Check, CheckCircle2, Clock, Copy, CreditCard, Mail, Receipt, RefreshCcw, RotateCcw,
  SearchX, XCircle,
} from 'lucide-react';
import { addNotification } from '../../../store/slices/uiSlice';
import paymentService from '../../../services/paymentService';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
import { BRAND, Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import RefundDialog from '../../../components/admin/payments/RefundDialog';
import PaymentMessages from '../../../components/admin/payments/PaymentMessages';
import NoRefundDialog from '../../../components/admin/payments/NoRefundDialog';
import { Button } from '../../../components/admin/ui/AdminKit';
import { MONEY_CHANGED } from '../../../hooks/useMoneyAlerts';
import { splitMoney } from '../../../utils/dashboardOverview';

const STATUS = {
  completed: { label: 'Completed', icon: CheckCircle2, pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  pending: { label: 'Pending', icon: Clock, pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  failed: { label: 'Failed', icon: XCircle, pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
  refunding: { label: 'Refund in progress', icon: RefreshCcw, pill: 'bg-violet-50 text-violet-700', dot: 'bg-violet-500' },
  refunded: { label: 'Refunded', icon: RefreshCcw, pill: 'bg-gray-100 text-gray-700', dot: 'bg-gray-400' },
};
const METHOD = { mobile_money: 'Mobile Money', card: 'Card', bank: 'Bank transfer', bank_transfer: 'Bank transfer', ussd: 'USSD' };

const money = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? `GHS ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : null;
};
const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null);
const pretty = (s) => String(s || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const CopyButton = ({ value, label }) => {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => { try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* blocked */ } }}
      className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 hover:text-[#004fa2] hover:border-[#004fa2]/30 transition-colors"
      aria-label={label}
    >
      {done ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      {done ? 'Copied' : 'Copy'}
    </button>
  );
};

const Row = ({ label, value, note, strong, tone }) => (
  <div className={`flex items-center justify-between gap-4 ${strong ? 'rounded-2xl bg-[#004fa2]/[0.05] px-4 py-3 -mx-4' : 'py-1'}`}>
    <dt className={`text-sm ${strong ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
      {label}{note && <span className="block text-[11px] text-gray-400 font-normal">{note}</span>}
    </dt>
    <dd className={`text-sm tabular-nums text-right ${strong ? 'text-base font-semibold text-[#004fa2]' : tone === 'due' ? 'font-semibold text-amber-600' : 'font-medium text-gray-900'}`}>{value}</dd>
  </div>
);

const PaymentDetailsPage = () => {
  const { reference } = useParams();
  const dispatch = useDispatch();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [askRefund, setAskRefund] = useState(false);
  const [askNoRefund, setAskNoRefund] = useState(false);
  const location = useLocation();
  const [writeNow, setWriteNow] = useState(location.state?.write ? 1 : 0); // "No refund" chosen on the Payments list
  const write = () => setWriteNow((n) => n + 1);
  const [refunding, setRefunding] = useState(false);

  const load = async () => {
    setLoadError(null);
    setLoading(true);
    try {
      const response = await paymentService.getTransactionDetails(reference);
      setPayment(response?.success ? response.data : null);
    } catch (error) {
      // Stay on the page with the error and Try again (no automatic redirect).
      setLoadError(error);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [reference]);

  const downloadReceipt = async () => {
    setDownloading(true);
    try {
      await paymentService.downloadReceipt(reference);
      dispatch(addNotification({ type: 'success', message: 'Receipt downloaded' }));
    } catch (error) {
      dispatch(addNotification({ type: 'error', message: error.message || "Couldn't download the receipt" }));
    } finally {
      setDownloading(false);
    }
  };

  const refund = async (reason) => {
    setRefunding(true);
    try {
      const result = await paymentService.refundPayment(reference, { reason: reason || 'Refund requested by admin' });
      dispatch(addNotification({ type: 'success', message: result.message || 'Refund sent. The customer has been told.' }));
      setAskRefund(false);
      window.dispatchEvent(new CustomEvent(MONEY_CHANGED));
    } catch (error) {
      setAskRefund(false);
      dispatch(addNotification({ type: 'error', message: error.userMessage || "Couldn't refund the payment. Please try again.", duration: 8000 }));
    } finally {
      setRefunding(false);
      load(); // shows the refund, or why it didn't go through
    }
  };

  const back = (
    <Link to="/admin/payments" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-gray-700 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:text-[#004fa2] transition-colors">
      <ArrowLeft size={15} aria-hidden="true" /> All payments
    </Link>
  );

  if (loading) {
    return <AdminLayout><div className="max-w-[1200px] mx-auto space-y-5">{back}<DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></div></AdminLayout>;
  }
  if (loadError) {
    return <AdminLayout><div className="max-w-[1200px] mx-auto space-y-5">{back}<div className="bg-white rounded-3xl"><ErrorState error={loadError} onRetry={load} /></div></div></AdminLayout>;
  }
  if (!payment) {
    return (
      <AdminLayout>
        <div className="max-w-[1200px] mx-auto space-y-5">
          {back}
          <div className="bg-white rounded-3xl px-6 py-14 text-center">
            <SearchX className="mx-auto text-gray-300" size={36} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">Payment not found</p>
            <p className="text-sm text-gray-500 mt-1">No payment has the reference {reference}.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const isCourse = payment.paymentType === 'training';
  const isPaid = ['completed', 'refunding', 'refunded'].includes(payment.status);
  const totalLabel = isPaid ? 'Total paid' : 'Amount to pay';
  const status = STATUS[payment.status] || STATUS.pending;
  const StatusIcon = status.icon;
  const { whole, cents } = splitMoney(payment.amount);
  const fee = Number(payment.processingFee);
  const hasFee = Number.isFinite(fee) && fee > 0;
  const name = payment.studentName || 'Unknown';
  const initials = name.split(' ').map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();

  const timeline = [
    { label: 'Payment started', at: payment.createdAt, done: true },
    { label: payment.status === 'failed' ? 'Payment failed' : 'Paid', at: payment.paidAt, done: !!payment.paidAt || payment.status === 'failed', tone: payment.status === 'failed' ? 'red' : 'green' },
    ...(['refunding', 'refunded'].includes(payment.status)
      ? [{ label: payment.status === 'refunded' ? 'Refunded' : 'Refund sent to Paystack', at: payment.refundedAt, done: true, tone: 'violet' }]
      : []),
  ];

  return (
    <AdminLayout>
      <div className="max-w-[1200px] mx-auto space-y-5 pb-10">
        {/* Top row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {back}
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton value={payment.reference} label="Copy payment reference" />
            {payment.status === 'completed' && !payment.refundDue && <Button variant="danger" icon={RotateCcw} onClick={() => setAskRefund(true)}>Refund</Button>}
            {isPaid && <button
              type="button"
              onClick={downloadReceipt}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-full bg-[#004fa2] hover:bg-[#003d7a] text-white px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60"
            >
              <Receipt size={15} aria-hidden="true" /> {downloading ? 'Downloading…' : 'Download receipt'}
            </button>}
          </div>
        </div>

        {(payment.refundDue || payment.refundProblem) && (
          <section className="flex flex-col gap-4 rounded-3xl bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-red-800">{payment.refundDue ? 'Refund needed' : "The last refund didn't go through"}</p>
              {payment.refundDue && <p className="mt-0.5 text-sm text-red-700">{name} was rejected{payment.rejectedAt ? ` on ${when(payment.rejectedAt)}` : ''} after paying. The money has not been returned yet.</p>}
              {payment.refundProblem && <p className="mt-1 text-sm text-red-700">{payment.refundDue ? "The last refund didn't go through: " : 'Paystack said: '}{payment.refundProblem}</p>}
            </div>
            {payment.refundDue && (
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button icon={Ban} onClick={() => setAskNoRefund(true)}>No refund</Button>
                <Button variant="danger" icon={RotateCcw} onClick={() => setAskRefund(true)}>Refund {money(payment.amount)}</Button>
              </div>
            )}
          </section>
        )}
        {payment.noRefund && (
          <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-medium text-gray-900">No refund</p>
              <p className="mt-0.5 break-words text-sm text-gray-600">{payment.noRefund.reason}</p>
              <p className="mt-1 text-xs text-gray-500">Decided by {payment.noRefund.by} on {when(payment.noRefund.at)}. {name} is not told until you message them. You can still refund this payment.</p>
            </div>
            {payment.studentEmail && <Button variant="primary" icon={Mail} className="shrink-0" onClick={write}>Message {name}</Button>}
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left */}
          <div className="lg:col-span-8 space-y-5">
            {/* Amount */}
            <section className="relative overflow-hidden rounded-3xl text-white p-6 sm:p-8" style={{ background: BRAND }}>
              <div className="absolute -right-16 -top-24 w-72 h-72 rounded-full bg-white/[0.07]" aria-hidden="true" />
              <div className="absolute right-40 -bottom-28 w-56 h-56 rounded-full bg-white/[0.05]" aria-hidden="true" />
              <div className="relative flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <p className="text-sm text-white/70">{isCourse ? 'Course payment' : 'Project payment'}</p>
                  <p className="mt-2 tabular-nums tracking-tight text-[40px] sm:text-[48px] leading-none font-semibold">
                    <span className="text-lg font-medium text-white/70 align-[0.9em] mr-1.5">{payment.currency || 'GHS'}</span>
                    {whole}<span className="text-white/50">{cents}</span>
                  </p>
                  <p className="mt-3 font-mono text-xs text-white/70 break-all">{payment.reference}</p>
                </div>
                <span className={`self-start inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${status.pill}`}>
                  <StatusIcon size={14} aria-hidden="true" /> {status.label}
                </span>
              </div>
              <div className="relative mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
                {[
                  { k: 'Method', v: METHOD[payment.paymentMethod] || pretty(payment.paymentMethod) || 'Not recorded' },
                  { k: 'Started', v: when(payment.createdAt) },
                  { k: 'Paid', v: when(payment.paidAt) || 'Not yet' },
                ].map((x) => (
                  <div key={x.k} className="rounded-2xl bg-white/10 ring-1 ring-white/15 px-4 py-3">
                    <p className="text-[11px] text-white/65">{x.k}</p>
                    <p className="text-sm font-medium mt-0.5">{x.v}</p>
                  </div>
                ))}
              </div>
            </section>

            {payment.studentEmail && <PaymentMessages payment={payment} writeNow={writeNow} />}

            {/* Breakdown */}
            <Card>
              <CardHeader title="Money breakdown" subtitle={isCourse ? (isPaid ? 'What the student paid' : 'What the student is paying') : 'Deposit on the project budget'} icon={CreditCard} />
              <dl className="space-y-2.5">
                {isCourse ? (
                  <>
                    {hasFee && <Row label="Course fee" value={money(Number(payment.amount) - fee)} />}
                    {hasFee && <Row label="Processing fee" note="1.5% + GHS 0.50" value={money(fee)} />}
                    <Row label={totalLabel} value={money(payment.amount)} strong />
                  </>
                ) : (
                  <>
                    {money(payment.depositAmount) && <Row label="Deposit" note="60% of the project budget" value={money(payment.depositAmount)} />}
                    {hasFee && <Row label="Processing fee" note="1.5% + GHS 0.50" value={money(fee)} />}
                    <Row label={totalLabel} value={money(payment.amount)} strong />
                    {money(payment.balanceDue) && <Row label="Balance due later" note="40% of the project budget" value={money(payment.balanceDue)} tone="due" />}
                  </>
                )}
              </dl>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader title="Timeline" subtitle="What happened to this payment" icon={Clock} />
              <ol className="space-y-4">
                {timeline.map((t, i) => (
                  <li key={t.label} className="relative flex gap-4">
                    {i < timeline.length - 1 && <span className="absolute left-[11px] top-7 bottom-[-12px] w-px bg-gray-200" aria-hidden="true" />}
                    <span className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${t.done ? (t.tone === 'red' ? 'bg-red-500' : t.tone === 'violet' ? 'bg-violet-500' : t.tone === 'green' ? 'bg-emerald-500' : 'bg-[#004fa2]') : 'bg-gray-200'}`}>
                      {t.done ? <Check size={13} className="text-white" aria-hidden="true" /> : <span className="w-2 h-2 rounded-full bg-white" />}
                    </span>
                    <div>
                      <p className={`text-sm font-medium ${t.done ? 'text-gray-900' : 'text-gray-400'}`}>{t.label}</p>
                      <p className="text-xs text-gray-400">{when(t.at) || (t.done ? 'Time not recorded' : 'Waiting')}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {payment.status === 'refunding' && (
                <p className="mt-5 rounded-2xl bg-violet-50 text-violet-700 text-sm px-4 py-3">Paystack usually takes 5–10 business days to complete a refund.</p>
              )}
              {payment.refundReason && (
                <p className="mt-3 text-sm text-gray-600"><span className="text-gray-400">Refund reason: </span>{payment.refundReason}</p>
              )}
            </Card>
          </div>

          {/* Right */}
          <div className="lg:col-span-4 space-y-5">
            <Card>
              <CardHeader title={isCourse ? 'Student' : 'Client'} subtitle="Who paid" />
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-[#004fa2] text-white font-semibold flex items-center justify-center shrink-0">{initials || '?'}</span>
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 truncate">{name}</p>
                  {payment.studentEmail && <p className="text-xs text-gray-500 truncate">{payment.studentEmail}</p>}
                </div>
              </div>
              {payment.studentEmail && (
                <div className="mt-4 flex gap-2">
                  <button type="button" onClick={write} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:text-[#004fa2] hover:border-[#004fa2]/30 transition-colors">
                    <Mail size={15} aria-hidden="true" /> Message
                  </button>
                  <CopyButton value={payment.studentEmail} label="Copy email address" />
                </div>
              )}
            </Card>

            <Card>
              <CardHeader title={isCourse ? 'Course' : 'Project'} subtitle="What this payment is for" />
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-2xl bg-[#004fa2]/[0.07] text-[#004fa2] flex items-center justify-center shrink-0">
                  {isCourse ? <BookOpen size={20} aria-hidden="true" /> : <Briefcase size={20} aria-hidden="true" />}
                </span>
                <div className="min-w-0">
                  <p className="font-medium text-gray-900">{payment.courseTitle || payment.projectTitle || 'Not recorded'}</p>
                  <p className="text-xs text-gray-500">{isCourse ? 'Training course' : 'Project request'}</p>
                </div>
              </div>
              <Link
                to={isCourse ? '/admin/course-applications' : '/admin/project-requests'}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:text-[#004fa2] hover:border-[#004fa2]/30 transition-colors"
              >
                {isCourse ? 'Open course applications' : 'Open project requests'}
              </Link>
            </Card>

            <Card>
              <CardHeader title="Status" subtitle="As recorded by the system" />
              <p className="flex items-center gap-2 text-sm text-gray-800">
                <span className={`w-2.5 h-2.5 rounded-full ${status.dot}`} aria-hidden="true" /> {status.label}
              </p>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                {payment.status === 'completed' && 'Confirmed with Paystack.'}
                {payment.status === 'pending' && 'Started but not confirmed by Paystack yet. It completes when the payer finishes or Paystack confirms it.'}
                {payment.status === 'failed' && 'Paystack did not take the money.'}
                {payment.status === 'refunding' && 'A refund was sent to Paystack and is in progress.'}
                {payment.status === 'refunded' && 'The money was returned to the payer.'}
              </p>
            </Card>
          </div>
        </div>

        <ActivityPanel entity="Payment" entityId={reference} />
        {askNoRefund && <NoRefundDialog payment={payment} onClose={() => setAskNoRefund(false)} onSaved={() => { load(); write(); }} />}
        {askRefund && <RefundDialog payment={payment} saving={refunding} onCancel={() => setAskRefund(false)} onConfirm={refund} />}
      </div>
    </AdminLayout>
  );
};

export default PaymentDetailsPage;
