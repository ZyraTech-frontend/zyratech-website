/**
 * Project deposit page (public) - C-074 redesign: steps, the payer's details and an order
 * summary side by side; the exact amounts (deposit, fee, total) come from the API and are
 * confirmed in PaymentSummaryDialog before Paystack opens.
 */
import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle, ArrowLeft, Building2, Briefcase, Check, CreditCard, GraduationCap, Loader2, Lock, Mail, Phone,
  ShieldCheck, Smartphone, User,
} from 'lucide-react';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import useSEO from '../../../hooks/useSEO';
import { validatePhoneNumber, getPhoneInputAttributes } from '../../../utils/phoneValidation';
import paymentService from '../../../services/paymentService';
import { paymentCallbackUrl } from '../../../utils/paymentCallback';
import PaymentSummaryDialog from '../../../components/payments/PaymentSummaryDialog';
import { depositPreview } from '../../../utils/projectDeposit';

const PACKAGES = {
  'student-projects': { label: 'Student project', icon: GraduationCap },
  'business-projects': { label: 'Business project', icon: Briefcase },
  enterprise: { label: 'Enterprise project', icon: Building2 },
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Steps = () => {
  const items = [
    { label: 'Request sent', state: 'done' },
    { label: 'Your details', state: 'current' },
    { label: 'Pay deposit', state: 'next' },
  ];
  return (
    <ol className="flex items-center gap-2 sm:gap-3" aria-label="Progress">
      {items.map((s, i) => (
        <li key={s.label} className="flex items-center gap-2 sm:gap-3 min-w-0">
          <span
            aria-current={s.state === 'current' ? 'step' : undefined}
            className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-semibold ${
              s.state === 'done' ? 'bg-white text-[#004fa2]' : s.state === 'current' ? 'bg-white/20 text-white ring-2 ring-white' : 'bg-white/10 text-white/60'
            }`}
          >
            {s.state === 'done' ? <Check size={14} aria-hidden="true" /> : i + 1}
          </span>
          <span className={`text-sm truncate ${s.state === 'next' ? 'text-white/60' : 'text-white'} ${s.state === 'current' ? 'font-medium' : ''}`}>{s.label}</span>
          {i < items.length - 1 && <span className="hidden sm:block w-8 h-px bg-white/30" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
};

const Input = ({ id, label, icon: Icon, error, hint, ...rest }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700">{label}</label>
    <div className="relative mt-1.5">
      <Icon size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`w-full rounded-2xl border bg-white py-3.5 pl-11 pr-4 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition focus:ring-2 ${
          error ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-[#004fa2]/40 focus:ring-[#004fa2]/15'
        }`}
        {...rest}
      />
    </div>
    {error
      ? <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>
      : hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-400">{hint}</p>}
  </div>
);

const money = (n) => `GHS ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const ProjectPaymentPage = () => {
  const { projectRequestId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const st = location.state || {};
  const projectTitle = st.projectTitle || '';
  const packageType = st.projectType || 'student-projects';
  const budgetRange = st.budget || '';

  useSEO({
    title: 'Project Payment - Secure Deposit',
    description: 'Complete your project request payment securely at Zyra Tech Hub.',
    url: projectRequestId ? `/projects/payment/${projectRequestId}` : '/projects',
  });

  const [form, setForm] = useState({ fullName: st.name || '', email: st.email || '', phone: st.phone || '' });
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [failure, setFailure] = useState('');
  const [summary, setSummary] = useState(null); // amounts from the API

  const change = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Enter your full name';
    if (!form.email.trim()) next.email = 'Enter your email address';
    else if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address, like name@example.com';
    if (!form.phone.trim()) next.phone = 'Enter your phone number';
    else {
      const v = validatePhoneNumber(form.phone);
      if (!v.isValid) next.phone = v.error;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setFailure('');
    if (!validate()) return;
    setProcessing(true);
    try {
      const amount = parseFloat(budgetRange) || 0;
      const response = await paymentService.initializePayment({
        projectRequestId,
        amount,
        totalProjectBudget: amount,
        currency: 'GHS',
        paymentPhase: 'deposit',
        studentName: form.fullName.trim(),
        studentEmail: form.email.trim(),
        callbackUrl: paymentCallbackUrl(), // back to the site the payer is on (C-068)
        projectTitle,
        projectType: packageType,
      });
      const p = response.data || response;
      if (!p.authorizationUrl) throw new Error('No payment link came back');
      sessionStorage.setItem('payment_reference', p.reference);
      sessionStorage.setItem('payment_project_id', projectRequestId);
      setSummary({
        url: p.authorizationUrl,
        deposit: p.depositAmount || 0,
        fee: p.processingFee || 0,
        total: p.totalAmount || 0,
        balance: p.balanceDue || 0,
      });
    } catch (error) {
      setFailure(error.response?.data?.error?.message || error.response?.data?.message || "We couldn't start the payment. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (!projectRequestId || !budgetRange) {
    return (
      <>
        <Navbar />
        <main className="bg-[#f4f6f9] px-4 py-20">
          <div className="mx-auto max-w-md rounded-[28px] bg-white p-8 text-center shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600"><AlertCircle size={26} aria-hidden="true" /></span>
            <h1 className="mt-5 text-2xl font-semibold text-gray-900">We couldn't find your request</h1>
            <p className="mt-2 text-sm text-gray-500">This page opens right after you send a project request. Start a new request, or contact us if you already paid.</p>
            <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
              <Link to="/projects/request" className="rounded-full bg-[#004fa2] px-5 py-3 text-sm font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90">Start a request</Link>
              <Link to="/contact" className="rounded-full border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 hover:border-[#004fa2]/30 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">Contact us</Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const pkg = PACKAGES[packageType] || PACKAGES['business-projects'];
  const PkgIcon = pkg.icon;
  const preview = depositPreview(budgetRange);

  return (
    <>
      <Navbar />

      <main className="bg-[#f4f6f9]">
        <section className="bg-[#004fa2] pt-10 pb-28 sm:pb-32">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/15 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90">
              <ArrowLeft size={15} aria-hidden="true" /> Back
            </button>
            <h1 className="mt-6 text-[30px] sm:text-[40px] leading-tight font-semibold text-white tracking-[-0.01em]">Pay your project deposit</h1>
            <p className="mt-2 max-w-xl text-white/75">Pay 60% now so we can start. The other 40% is paid later, not today.</p>
            <div className="mt-7"><Steps /></div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 -mt-20 sm:-mt-24 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <form onSubmit={submit} noValidate className="lg:col-span-7 rounded-[28px] bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(16,24,40,0.06)]">
              <h2 className="text-xl font-semibold text-gray-900">Your details</h2>
              <p className="mt-1 text-sm text-gray-500">Your receipt and project updates go to this email and phone.</p>

              <div className="mt-6 space-y-5">
                <Input id="fullName" name="fullName" label="Full name" icon={User} value={form.fullName} onChange={change} error={errors.fullName} autoComplete="name" placeholder="Yaw Test" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input id="email" name="email" type="email" label="Email address" icon={Mail} value={form.email} onChange={change} error={errors.email} autoComplete="email" placeholder="you@example.com" />
                  <Input id="phone" name="phone" type="tel" label="Phone number" icon={Phone} value={form.phone} onChange={change} error={errors.phone} autoComplete="tel" placeholder="+233 20 000 0000" hint="Used for Mobile Money and project updates" {...getPhoneInputAttributes()} />
                </div>
              </div>

              {failure && (
                <p role="alert" className="mt-6 flex gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={18} className="shrink-0" aria-hidden="true" />{failure}
                </p>
              )}

              <button
                type="submit"
                disabled={processing}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#004fa2] px-6 py-4 text-[15px] font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 disabled:opacity-70 transition-colors"
              >
                {processing ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Lock size={17} aria-hidden="true" />}
                {processing ? 'Preparing your payment…' : 'Review and pay'}
              </button>
              <p className="mt-3 text-center text-xs text-gray-400">You'll see the exact total, including the processing fee, before anything is charged.</p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-gray-100 pt-6 text-sm text-gray-500">
                <span className="inline-flex items-center gap-2"><Smartphone size={16} aria-hidden="true" />Mobile Money</span>
                <span className="inline-flex items-center gap-2"><CreditCard size={16} aria-hidden="true" />Card</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck size={16} aria-hidden="true" />Secured by Paystack</span>
              </div>
            </form>

            <aside className="lg:col-span-5 space-y-5">
              <section className="rounded-[28px] bg-white p-6 sm:p-7 shadow-[0_8px_30px_rgba(16,24,40,0.06)]">
                <p className="text-xs text-gray-400">Your project</p>
                <h2 className="mt-1 text-lg font-semibold text-gray-900 break-words">{projectTitle || 'Your project'}</h2>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-600">
                  <PkgIcon size={13} aria-hidden="true" />{pkg.label}
                </span>

                {preview ? (
                  <>
                    <div className="mt-6 rounded-2xl bg-[#004fa2]/[0.05] p-5">
                      <p className="text-sm text-gray-500">Deposit to pay now (60%)</p>
                      <p className="mt-1 text-3xl font-semibold tracking-tight text-gray-900 tabular-nums">{money(preview.deposit)}</p>
                      <p className="mt-1 text-xs text-gray-400">+ Paystack processing fee, shown before you pay</p>
                    </div>
                    <dl className="mt-5 space-y-3 text-sm">
                      <div className="flex justify-between gap-4"><dt className="text-gray-500">Project amount</dt><dd className="tabular-nums font-medium text-gray-900">{money(preview.amount)}</dd></div>
                      <div className="flex justify-between gap-4"><dt className="text-gray-500">Deposit (60%)</dt><dd className="tabular-nums font-medium text-gray-900">{money(preview.deposit)}</dd></div>
                      <div className="flex justify-between gap-4 border-t border-gray-100 pt-3"><dt className="text-gray-500">Paid later (40%)</dt><dd className="tabular-nums text-gray-500">{money(preview.balance)}</dd></div>
                    </dl>
                  </>
                ) : (
                  <p className="mt-6 rounded-2xl bg-gray-50 p-4 text-sm text-gray-600">The deposit is 60% of your project amount. You'll see the exact amount on the next step.</p>
                )}
              </section>

              <section className="rounded-[28px] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <h3 className="text-sm font-medium text-gray-900">What happens next</h3>
                <ol className="mt-4 space-y-3 text-sm text-gray-600">
                  {['Check the total and pay on Paystack.', 'Your receipt arrives by email.', 'Our team reviews your requirements within 1–2 business days and contacts you.'].map((t, i) => (
                    <li key={t} className="flex gap-3">
                      <span className="w-6 h-6 shrink-0 rounded-full bg-gray-100 text-xs font-medium text-gray-600 flex items-center justify-center">{i + 1}</span>
                      <span className="pt-0.5">{t}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </aside>
          </div>
        </div>
      </main>

      <PaymentSummaryDialog
        open={!!summary}
        projectTitle={projectTitle}
        budget={parseFloat(budgetRange || 0)}
        deposit={summary?.deposit || 0}
        fee={summary?.fee || 0}
        total={summary?.total || 0}
        balance={summary?.balance || 0}
        onEdit={() => setSummary(null)}
        onPay={() => { if (summary?.url) window.location.href = summary.url; }}
      />

      <Footer />
    </>
  );
};

export default ProjectPaymentPage;
