/**
 * Payment status panel (C-071): verifying, confirmed, failed or could-not-check, in the receipt style.
 * Reference: Dribbble payment-processing screens - one clear state, the steps being done, what to do next.
 * Lucide icons only.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Loader2, LifeBuoy, ShieldCheck, XCircle } from 'lucide-react';

const TONES = {
  loading: { icon: Loader2, ring: 'bg-[#004fa2]/[0.07] ring-[#004fa2]/[0.05]', color: 'text-[#004fa2]', spin: true },
  success: { icon: CheckCircle2, ring: 'bg-emerald-50 ring-emerald-50/60', color: 'text-emerald-600' },
  failed: { icon: XCircle, ring: 'bg-red-50 ring-red-50/60', color: 'text-red-600' },
  error: { icon: AlertTriangle, ring: 'bg-amber-50 ring-amber-50/60', color: 'text-amber-600' },
};

/** A step list: done (tick), active (spinner) or waiting. */
export const StatusSteps = ({ steps }) => (
  <ol className="mt-7 space-y-3 text-left">
    {steps.map((s) => (
      <li key={s.label} className="flex items-center gap-3">
        <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
          s.state === 'done' ? 'bg-emerald-500 text-white' : s.state === 'active' ? 'bg-[#004fa2]/[0.08] text-[#004fa2]' : 'bg-gray-100 text-gray-300'}`}
        >
          {s.state === 'done' ? <Check size={14} aria-hidden="true" /> : s.state === 'active' ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <span className="w-1.5 h-1.5 rounded-full bg-current" />}
        </span>
        <span className={`text-sm ${s.state === 'waiting' ? 'text-gray-400' : 'text-gray-800'} ${s.state === 'active' ? 'font-medium' : ''}`}>{s.label}</span>
      </li>
    ))}
  </ol>
);

/**
 * @param {'loading'|'success'|'failed'|'error'} tone
 * @param {Array<{label:string,to?:string,onClick?:Function,primary?:boolean}>} actions
 */
const PaymentStatus = ({ tone = 'loading', title, message, reference, steps, actions = [], note, helpTo = '/contact' }) => {
  const t = TONES[tone] || TONES.loading;
  const Icon = t.icon;
  return (
    <section className="bg-[#f4f6f9] min-h-[70vh] px-4 py-14 sm:py-20" aria-live="polite">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-[28px] shadow-[0_20px_50px_rgba(0,40,90,0.10)] px-6 sm:px-9 py-9 text-center">
          <span className={`mx-auto w-16 h-16 rounded-full ring-8 flex items-center justify-center ${t.ring}`}>
            <Icon size={30} className={`${t.color} ${t.spin ? 'animate-spin' : ''}`} aria-hidden="true" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold text-gray-900 tracking-tight">{title}</h1>
          {message && <p className="mt-2 text-sm text-gray-500 leading-relaxed">{message}</p>}
          {reference && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-gray-50 px-3 py-1.5 text-xs text-gray-500">
              Reference <span className="font-mono font-semibold text-gray-800 break-all">{reference}</span>
            </p>
          )}
          {steps && <StatusSteps steps={steps} />}
          {actions.length > 0 && (
            <div className={`mt-8 grid gap-3 ${actions.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {actions.map((a) => {
                const cls = a.primary
                  ? 'inline-flex items-center justify-center gap-2 rounded-full bg-[#004fa2] hover:bg-[#003d7a] text-white px-5 py-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90'
                  : 'inline-flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50 text-gray-800 px-5 py-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30';
                const body = <>{a.label}{a.primary && <ArrowRight size={15} aria-hidden="true" />}</>;
                return a.to
                  ? <Link key={a.label} to={a.to} className={cls}>{body}</Link>
                  : <button key={a.label} type="button" onClick={a.onClick} className={cls}>{body}</button>;
              })}
            </div>
          )}
          {note && <p className="mt-6 text-xs text-gray-400">{note}</p>}
        </div>
        <div className="mt-5 flex items-center justify-center gap-5 text-xs text-gray-500">
          <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} aria-hidden="true" /> Secured by Paystack</span>
          <Link to={helpTo} className="inline-flex items-center gap-1.5 hover:text-[#004fa2]"><LifeBuoy size={14} aria-hidden="true" /> Need help?</Link>
        </div>
      </div>
    </section>
  );
};

export default PaymentStatus;
