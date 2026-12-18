/**
 * Payment receipt shown after a successful payment (course or project).
 * Reference: a white "receipt ticket" on a brand band with a perforated divider (Dribbble receipt pages).
 * Lucide icons only; every figure comes from the confirmed payment.
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, Copy, LifeBuoy, Mail, ShieldCheck } from 'lucide-react';
import { splitMoney } from '../../utils/dashboardOverview';

const Amount = ({ value }) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return <span className="text-[40px] font-semibold text-gray-900">{value || '-'}</span>;
  const { whole, cents } = splitMoney(n);
  return (
    <span className="tabular-nums tracking-tight text-[40px] sm:text-[46px] leading-none font-semibold text-gray-900">
      <span className="text-lg font-medium text-gray-400 align-[0.9em] mr-1.5">GHS</span>
      {whole}<span className="text-gray-300">{cents}</span>
    </span>
  );
};

const CopyReference = ({ value }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked: the reference is still visible to copy by hand */ }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-600 hover:border-[#004fa2]/30 hover:text-[#004fa2] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"
      aria-label="Copy payment reference"
    >
      {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
};

/** A dashed line with round cut-outs at both edges, like a torn receipt. */
const Perforation = () => (
  <div className="relative my-6" aria-hidden="true">
    <span className="absolute -left-[38px] top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#f4f6f9]" />
    <span className="absolute -right-[38px] top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#f4f6f9]" />
    <div className="border-t-2 border-dashed border-gray-200" />
  </div>
);

const fmtMoney = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? `GHS ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : null;
};

/**
 * @param {object} props
 * @param {string} props.kicker        small label above the title, e.g. "Project deposit"
 * @param {string} props.payerName
 * @param {number|string} props.amount total paid (GHS)
 * @param {string} props.reference
 * @param {Array<{label:string,value:React.ReactNode}>} props.details
 * @param {Array<{label:string,amount:number|string,note?:string,tone?:'total'|'due'}>} props.breakdown
 * @param {string} props.email          where the receipt went
 * @param {Array<{icon:any,title:string,text:string}>} props.nextSteps
 * @param {{label:string,onClick?:Function,to?:string}} props.primary
 * @param {{label:string,onClick?:Function,to?:string}} props.secondary
 * @param {string} props.helpTo         contact page
 */
const PaymentReceipt = ({ kicker, payerName, amount, reference, details = [], breakdown = [], email, nextSteps = [], primary, secondary, helpTo = '/contact' }) => {
  const Btn = ({ action, className, children }) =>
    action?.to
      ? <Link to={action.to} className={className}>{children}</Link>
      : <button type="button" onClick={action?.onClick} className={className}>{children}</button>;

  return (
    <section className="bg-[#f4f6f9] pb-16">
      {/* Brand band */}
      <div className="relative overflow-hidden bg-[#004fa2] pt-12 pb-48 sm:pt-14">
        <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-white/[0.06]" aria-hidden="true" />
        <div className="absolute -left-20 bottom-0 w-64 h-64 rounded-full bg-white/[0.04]" aria-hidden="true" />
        <div className="relative max-w-5xl mx-auto px-4 text-center text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-medium">
            <ShieldCheck size={14} aria-hidden="true" /> Paid securely with Paystack
          </span>
          <h1 className="mt-4 text-[30px] sm:text-[38px] leading-tight font-semibold tracking-tight">
            Thank you{payerName ? `, ${payerName.split(' ')[0]}` : ''}
          </h1>
          <p className="mt-2 text-white/75">{kicker}</p>
        </div>
      </div>

      <div className="relative max-w-5xl mx-auto px-4 -mt-36">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          {/* Receipt ticket */}
          <article className="bg-white rounded-[28px] shadow-[0_20px_50px_rgba(0,40,90,0.12)] px-6 sm:px-10 py-8 sm:py-10 overflow-hidden">
            <div className="flex flex-col items-center text-center">
              <span className="w-16 h-16 rounded-full bg-emerald-50 ring-8 ring-emerald-50/60 flex items-center justify-center">
                <CheckCircle2 size={32} className="text-emerald-600" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-xl font-semibold text-gray-900">Payment successful</h2>
              <p className="mt-1 text-sm text-gray-500">Total paid</p>
              <div className="mt-2"><Amount value={amount} /></div>
            </div>

            <Perforation />

            <dl className="space-y-3.5">
              {reference && (
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
                  <dt className="text-sm text-gray-500">Reference</dt>
                  <dd className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[13px] font-semibold text-gray-900 break-all">{reference}</span>
                    <CopyReference value={reference} />
                  </dd>
                </div>
              )}
              {details.filter((d) => d.value).map((d) => (
                <div key={d.label} className="flex items-center justify-between gap-4">
                  <dt className="text-sm text-gray-500">{d.label}</dt>
                  <dd className="text-sm font-medium text-gray-900 text-right">{d.value}</dd>
                </div>
              ))}
            </dl>

            {breakdown.length > 0 && (
              <>
                <div className="my-6 border-t border-gray-100" />
                <dl className="space-y-3">
                  {breakdown.filter((b) => fmtMoney(b.amount)).map((b) => (
                    <div
                      key={b.label}
                      className={`flex items-center justify-between gap-4 ${b.tone === 'total' ? 'rounded-2xl bg-[#004fa2]/[0.05] px-4 py-3 -mx-4' : ''}`}
                    >
                      <dt className={`text-sm ${b.tone === 'total' ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
                        {b.label}
                        {b.note && <span className="block text-[11px] text-gray-400 font-normal">{b.note}</span>}
                      </dt>
                      <dd className={`text-sm tabular-nums ${b.tone === 'total' ? 'text-base font-semibold text-[#004fa2]' : b.tone === 'due' ? 'font-semibold text-amber-600' : 'font-medium text-gray-900'}`}>
                        {fmtMoney(b.amount)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            {email && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-gray-50 p-4">
                <span className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#004fa2] shrink-0 shadow-sm">
                  <Mail size={16} aria-hidden="true" />
                </span>
                <p className="text-sm text-gray-600">
                  Your receipt and confirmation were sent to <span className="font-medium text-gray-900 break-all">{email}</span>. Keep them with the reference above.
                </p>
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {primary && (
                <Btn action={primary} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#004fa2] hover:bg-[#003d7a] text-white px-6 py-3.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90">
                  {primary.label} <ArrowRight size={16} aria-hidden="true" />
                </Btn>
              )}
              {secondary && (
                <Btn action={secondary} className="inline-flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50 text-gray-800 px-6 py-3.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                  {secondary.label}
                </Btn>
              )}
            </div>
          </article>

          {/* Side column */}
          <aside className="space-y-6">
            {nextSteps.length > 0 && (
              <div className="bg-white rounded-[28px] p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <h3 className="text-[15px] font-semibold text-gray-900">What happens next</h3>
                <ol className="mt-5 space-y-5">
                  {nextSteps.map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <li key={s.title} className="relative flex gap-4">
                        {i < nextSteps.length - 1 && <span className="absolute left-[19px] top-11 bottom-[-14px] w-px bg-gray-200" aria-hidden="true" />}
                        <span className="w-10 h-10 rounded-full bg-[#004fa2]/[0.07] text-[#004fa2] flex items-center justify-center shrink-0">
                          <Icon size={17} aria-hidden="true" />
                        </span>
                        <div className="pt-0.5">
                          <p className="text-sm font-semibold text-gray-900">{s.title}</p>
                          <p className="text-[13px] text-gray-500 mt-0.5 leading-relaxed">{s.text}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
            <Link to={helpTo} className="group flex items-center gap-4 bg-white rounded-[28px] p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:shadow-[0_8px_24px_rgba(16,24,40,0.06)] transition-shadow">
              <span className="w-11 h-11 rounded-full bg-gray-50 text-gray-600 group-hover:text-[#004fa2] flex items-center justify-center shrink-0">
                <LifeBuoy size={19} aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-gray-900">Problem with your payment?</span>
                <span className="block text-[13px] text-gray-500">Contact us with your reference.</span>
              </span>
              <ArrowRight size={16} className="text-gray-300 group-hover:text-[#004fa2]" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default PaymentReceipt;
