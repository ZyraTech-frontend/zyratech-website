/**
 * Project request details (admin) - C-072 redesign in the dashboard style.
 * Five states: loading (delayed skeleton), error (Try again), not found, populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  ArrowLeft, ArrowUpRight, Building2, CalendarClock, Check, CheckCircle2, Circle, Code2, Copy, CreditCard, FileText,
  Layers, Mail, MonitorSmartphone, Phone, SearchX, Trash2, Wallet, X, XCircle,
} from 'lucide-react';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import PageIntro from '../../../components/admin/layout/PageIntro';
import projectRequestService from '../../../services/projectRequestService';
import paymentService from '../../../services/paymentService';
import { useAuth } from '../../../hooks/useAuth';
import { canAccessFeature, isSuperAdmin, checkPermissionAndShowError } from '../../../utils/permissionHelper';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { Avatar, RequestStatusPill, ReviewDialog } from '../../../components/admin/projects/ProjectAdminUI';
import { PACKAGE } from '../../../components/admin/projects/projectAdminConfig';
import { formatBudget, mainPayment, paymentsForRequest, pretty } from '../../../utils/projectAdmin';
import { splitMoney } from '../../../utils/dashboardOverview';

const NO_ACCESS = 'You need the Software projects permission';
const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null);
const money = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? `GHS ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '—';
};
const PAY_STATUS = {
  completed: 'Paid', pending: 'Waiting for payment', failed: 'Failed', refunding: 'Refund in progress', refunded: 'Refunded',
};
const METHOD = { mobile_money: 'Mobile Money', card: 'Card', bank: 'Bank transfer', bank_transfer: 'Bank transfer', ussd: 'USSD' };

const CopyId = ({ value }) => {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => { try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* blocked */ } }}
      className="group inline-flex max-w-full items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 font-mono text-xs text-gray-600 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"
      aria-label="Copy request ID"
    >
      <span className="truncate">{value}</span>
      {done ? <Check size={13} aria-hidden="true" /> : <Copy size={13} className="shrink-0" aria-hidden="true" />}
    </button>
  );
};

const Fact = ({ icon: Icon, label, value }) => (
  <div className="rounded-2xl bg-gray-50 p-4">
    <p className="flex items-center gap-1.5 text-xs text-gray-500"><Icon size={13} aria-hidden="true" />{label}</p>
    <p className="mt-1.5 font-medium text-gray-900 break-words">{value || '—'}</p>
  </div>
);

const ContactRow = ({ icon: Icon, label, value, href }) => (
  <li className="flex items-center gap-3 py-2.5">
    <span className="w-9 h-9 shrink-0 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center"><Icon size={15} aria-hidden="true" /></span>
    <div className="min-w-0">
      <p className="text-xs text-gray-400">{label}</p>
      {href ? (
        <a href={href} className="block truncate text-sm font-medium text-gray-900 hover:text-[#004fa2] outline-none focus-visible:underline">{value}</a>
      ) : (
        <p className="truncate text-sm font-medium text-gray-900">{value}</p>
      )}
    </div>
  </li>
);

const ProjectRequestDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userRole, userPermissions } = useAuth();
  const canManage = isSuperAdmin(userRole) || canAccessFeature(userPermissions, userRole, 'projects');

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [payments, setPayments] = useState([]);
  const [paymentState, setPaymentState] = useState('idle'); // idle | loading | done | error
  const [review, setReview] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadPayments = useCallback(async (req) => {
    setPaymentState('loading');
    try {
      // Narrow by the client's email on the server, then match the project title here (C-072).
      const response = await paymentService.getTransactions({ search: req.email, limit: 100 });
      const rows = Array.isArray(response?.data?.data) ? response.data.data : [];
      setPayments(paymentsForRequest(rows, req));
      setPaymentState('done');
    } catch {
      setPaymentState('error');
    }
  }, []);

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    try {
      const response = await projectRequestService.getProjectRequestById(id);
      setRequest(response || null);
      if (response) loadPayments(response);
    } catch (err) {
      if (err?.response?.status === 404) setRequest(null);
      else setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [id, loadPayments]);

  useEffect(() => { load(); }, [load]);

  const denied = () => checkPermissionAndShowError(userPermissions, userRole, 'projects', dispatch, 'Software Projects', 'Software');

  const confirmReview = async (notes) => {
    setSaving(true);
    try {
      const updated = await projectRequestService.updateProjectRequestStatus(id, { status: review, reviewNotes: notes });
      setRequest((prev) => ({ ...prev, ...(updated || {}), status: review, reviewNotes: notes, reviewedAt: updated?.reviewedAt || new Date().toISOString() }));
      setReview(null);
      dispatch(addNotification({ type: 'success', message: `Request ${review === 'approved' ? 'approved' : 'rejected'}` }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: `Couldn't update the request: ${err.message}` }));
    } finally {
      setSaving(false);
    }
  };

  const remove = () => {
    if (!canManage) { denied(); return; }
    dispatch(openConfirmDialog({
      title: 'Delete project request',
      message: `Delete "${request.projectTitle}" from ${request.fullName}? This can't be undone.`,
      isDangerous: true,
      onConfirm: async () => {
        try {
          await projectRequestService.deleteProjectRequest(id);
          dispatch(addNotification({ type: 'success', message: 'Request deleted' }));
          navigate('/admin/project-requests');
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: `Couldn't delete the request: ${err.message}` }));
        }
      },
    }));
  };

  const back = (
    <Link to="/admin/project-requests" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-gray-700 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors">
      <ArrowLeft size={15} aria-hidden="true" /> All requests
    </Link>
  );

  if (loading) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></div></AdminLayout>;
  if (loadError) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<div className="bg-white rounded-3xl"><ErrorState error={loadError} onRetry={load} /></div></div></AdminLayout>;
  if (!request) {
    return (
      <AdminLayout>
        <div className="max-w-[1480px] space-y-5">
          {back}
          <div className="bg-white rounded-3xl px-6 py-14 text-center">
            <SearchX className="mx-auto text-gray-300" size={36} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">Request not found</p>
            <p className="text-sm text-gray-500 mt-1">It may have been deleted.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const pkg = PACKAGE[request.packageType];
  const payment = mainPayment(payments);
  const paid = payment && ['completed', 'refunding', 'refunded'].includes(payment.status);
  const { whole, cents } = splitMoney(payment?.amount || 0);
  const reviewed = request.status !== 'pending';

  const steps = [
    { label: 'Request submitted', at: when(request.createdAt), done: true },
    {
      label: request.status === 'rejected' ? 'Rejected' : request.status === 'approved' ? 'Approved' : 'Waiting for review',
      at: reviewed ? when(request.reviewedAt) : null,
      done: reviewed,
      tone: request.status === 'rejected' ? 'red' : 'blue',
      note: request.reviewNotes,
    },
    { label: paid ? 'Deposit paid' : 'Deposit not paid yet', at: paid ? when(payment.paidAt) : null, done: !!paid },
  ];

  return (
    <AdminLayout>
      <PageIntro>
        <div className="max-w-[1480px] pt-1 pb-6 space-y-5">
          {back}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <RequestStatusPill status={request.status} />
                {pkg && <span className="text-sm text-gray-400">{pkg.label} package</span>}
              </div>
              <h1 className="mt-2 text-[30px] sm:text-[38px] leading-[1.15] font-medium text-gray-900 tracking-[-0.02em] break-words">{request.projectTitle}</h1>
              <p className="mt-1 text-sm text-gray-500">From {request.fullName} · {when(request.createdAt)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {request.status !== 'rejected' && (
                <button
                  type="button"
                  onClick={() => (canManage ? setReview('rejected') : denied())}
                  disabled={!canManage}
                  title={!canManage ? NO_ACCESS : undefined}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-red-600 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:bg-red-50 outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <X size={16} aria-hidden="true" /> Reject
                </button>
              )}
              {request.status !== 'approved' && (
                <button
                  type="button"
                  onClick={() => (canManage ? setReview('approved') : denied())}
                  disabled={!canManage}
                  title={!canManage ? NO_ACCESS : undefined}
                  className="inline-flex items-center gap-2 rounded-full bg-[#004fa2] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Check size={16} aria-hidden="true" /> Approve
                </button>
              )}
              <button
                type="button"
                onClick={remove}
                disabled={!canManage}
                aria-label="Delete request"
                title={!canManage ? NO_ACCESS : 'Delete request'}
                className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:text-red-600 hover:bg-red-50 outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </PageIntro>

      <div className="max-w-[1480px] grid grid-cols-1 lg:grid-cols-12 gap-5 pb-8">
        {/* Left */}
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-6">
            <CardHeader title="Project brief" subtitle="What the client asked for" icon={FileText} />
            <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-700">{request.description || 'No description given.'}</p>

            <div className="mt-6 grid grid-cols-2 xl:grid-cols-4 gap-3">
              <Fact icon={MonitorSmartphone} label="Project type" value={pretty(request.projectType)} />
              <Fact icon={Layers} label="Package" value={pkg?.label || pretty(request.packageType)} />
              <Fact icon={Wallet} label="Budget" value={formatBudget(request.budget)} />
              <Fact icon={CalendarClock} label="Timeline" value={request.timeline} />
            </div>

            {request.technologies?.length > 0 && (
              <div className="mt-6">
                <p className="flex items-center gap-1.5 text-xs text-gray-500"><Code2 size={13} aria-hidden="true" />Technologies</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {request.technologies.map((t) => (
                    <span key={t} className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700">{t}</span>
                  ))}
                </div>
              </div>
            )}

            {request.additionalNotes && (
              <div className="mt-6 rounded-2xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Additional notes</p>
                <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-gray-700">{request.additionalNotes}</p>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <CardHeader title="Progress" subtitle="Where this request is" icon={CheckCircle2} />
            <ol className="relative">
              {steps.map((s, i) => {
                const red = s.tone === 'red' && s.done;
                return (
                  <li key={s.label} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < steps.length - 1 && <span className={`absolute left-[11px] top-7 bottom-1 w-px ${s.done ? 'bg-[#004fa2]/30' : 'bg-gray-200'}`} aria-hidden="true" />}
                    <span className={`relative z-10 mt-0.5 w-6 h-6 shrink-0 rounded-full flex items-center justify-center ${
                      red ? 'bg-red-50 text-red-600' : s.done ? 'bg-[#004fa2] text-white' : 'bg-gray-100 text-gray-300'
                    }`}>
                      {red ? <XCircle size={14} aria-hidden="true" /> : s.done ? <Check size={13} aria-hidden="true" /> : <Circle size={8} aria-hidden="true" />}
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${s.done ? 'text-gray-900' : 'text-gray-400'}`}>{s.label}</p>
                      {s.at && <p className="text-xs text-gray-400 mt-0.5">{s.at}</p>}
                      {s.note && <p className="mt-2 rounded-2xl bg-gray-50 px-4 py-3 text-sm text-gray-700 whitespace-pre-line break-words">“{s.note}”</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        {/* Right */}
        <div className="lg:col-span-4 space-y-5">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <Avatar name={request.fullName} size="lg" />
              <div className="min-w-0">
                <p className="text-xs text-gray-400">Client</p>
                <p className="text-lg font-medium text-gray-900 truncate">{request.fullName}</p>
              </div>
            </div>
            <ul className="mt-4 divide-y divide-gray-100">
              <ContactRow icon={Mail} label="Email" value={request.email} href={`mailto:${request.email}`} />
              {request.phone && <ContactRow icon={Phone} label="Phone" value={request.phone} href={`tel:${request.phone}`} />}
              {request.company && <ContactRow icon={Building2} label="Company" value={request.company} />}
            </ul>
            <a
              href={`mailto:${request.email}?subject=${encodeURIComponent(`Your project request: ${request.projectTitle}`)}`}
              className="mt-4 flex items-center justify-center gap-2 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:border-[#004fa2]/30 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors"
            >
              <Mail size={15} aria-hidden="true" /> Email client
            </a>
          </Card>

          {/* Payment */}
          {paymentState === 'loading' && <div className="h-56 rounded-3xl bg-white animate-pulse" aria-label="Loading payment" />}
          {paymentState === 'error' && (
            <Card className="p-6">
              <CardHeader title="Payment" icon={CreditCard} />
              <p className="text-sm text-gray-500">Couldn't load the payment.</p>
              <button type="button" onClick={() => loadPayments(request)} className="mt-3 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">Try again</button>
            </Card>
          )}
          {paymentState === 'done' && !payment && (
            <Card className="p-6">
              <CardHeader title="Payment" icon={CreditCard} />
              <p className="text-sm text-gray-500">No deposit has been paid for this request yet.</p>
            </Card>
          )}
          {paymentState === 'done' && payment && (
            <section className="rounded-3xl bg-[#004fa2] p-6 text-white">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-white/70">{paid ? 'Deposit paid' : PAY_STATUS[payment.status] || 'Payment'}</p>
                <Link
                  to={`/admin/payments/${payment.reference}`}
                  aria-label="Open payment"
                  title="Open payment"
                  className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90"
                >
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-2 text-4xl font-medium tracking-tight tabular-nums">
                <span className="text-xl text-white/60 mr-1">GHS</span>{whole}<span className="text-white/50">{cents}</span>
              </p>
              <p className="mt-1 text-xs text-white/60">Total {paid ? 'paid' : 'to pay'}, including the processing fee</p>

              <dl className="mt-5 space-y-2 rounded-2xl bg-white/10 p-4 text-sm">
                {payment.depositAmount != null && (
                  <div className="flex justify-between gap-3"><dt className="text-white/70">Deposit</dt><dd className="tabular-nums">{money(payment.depositAmount)}</dd></div>
                )}
                {Number(payment.processingFee) > 0 && (
                  <div className="flex justify-between gap-3"><dt className="text-white/70">Processing fee</dt><dd className="tabular-nums">{money(payment.processingFee)}</dd></div>
                )}
                {Number(payment.balanceDue) > 0 && (
                  <div className="flex justify-between gap-3 border-t border-white/15 pt-2 font-medium"><dt>Balance due later</dt><dd className="tabular-nums">{money(payment.balanceDue)}</dd></div>
                )}
              </dl>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/70">
                {payment.paymentMethod && <span>{METHOD[payment.paymentMethod] || pretty(payment.paymentMethod)}</span>}
                {payment.paidAt && <span>{when(payment.paidAt)}</span>}
                <span className="font-mono">{payment.reference}</span>
              </div>
              {payments.length > 1 && (
                <p className="mt-3 text-xs text-white/60">{payments.length - 1} other payment attempt{payments.length > 2 ? 's' : ''} for this request.</p>
              )}
            </section>
          )}

          <Card className="p-6">
            <CardHeader title="Request ID" subtitle={`Last updated ${when(request.updatedAt) || '—'}`} icon={FileText} />
            <CopyId value={request.id} />
          </Card>
        </div>

        <div className="lg:col-span-12">
          <ActivityPanel entity="ProjectRequest" entityId={id} />
        </div>
      </div>

      {review && (
        <ReviewDialog request={request} decision={review} saving={saving} onCancel={() => setReview(null)} onConfirm={confirmReview} />
      )}
    </AdminLayout>
  );
};

export default ProjectRequestDetailsPage;
