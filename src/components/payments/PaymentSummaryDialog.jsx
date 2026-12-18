/**
 * "Review your payment" dialog shown before Paystack (C-071).
 * Reference: Dribbble checkout/confirmation dialogs - the total first, a short breakdown, one clear pay button.
 * Lucide icons only.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Briefcase, Info, Loader2, Lock, ShieldCheck, X } from 'lucide-react';
import { splitMoney } from '../../utils/dashboardOverview';

const money = (v) => `GHS ${Number(v || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PaymentSummaryDialog = ({ open, projectTitle, budget, deposit, fee, total, balance, onEdit, onPay }) => {
  const [leaving, setLeaving] = useState(false);
  const payRef = useRef(null);
  const editRef = useRef(onEdit);
  editRef.current = onEdit;

  useEffect(() => {
    if (!open) return undefined;
    setLeaving(false);
    payRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') editRef.current(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;
  const { whole, cents } = splitMoney(total);

  const pay = () => { setLeaving(true); onPay(); };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="pay-summary-title">
      <button type="button" className="absolute inset-0 bg-gray-900/40 backdrop-blur-[2px]" aria-label="Close" onClick={onEdit} />
      <div className="relative w-full sm:max-w-[440px] bg-white rounded-t-[28px] sm:rounded-[28px] shadow-[0_30px_80px_rgba(0,30,70,0.25)] overflow-hidden">
        {/* Top: what and how much */}
        <div className="relative bg-[#004fa2] text-white px-6 sm:px-8 pt-7 pb-8 overflow-hidden">
          <div className="absolute -right-14 -top-16 w-48 h-48 rounded-full bg-white/[0.07]" aria-hidden="true" />
          <button type="button" onClick={onEdit} className="absolute right-4 top-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-white/90" aria-label="Close and edit details">
            <X size={17} aria-hidden="true" />
          </button>
          <p className="relative text-xs font-medium text-white/70 uppercase tracking-[0.08em]">Review your payment</p>
          <h2 id="pay-summary-title" className="relative mt-3 text-sm text-white/80">To pay now (deposit + fee)</h2>
          <p className="relative mt-1 tabular-nums tracking-tight text-[40px] leading-none font-semibold">
            <span className="text-base font-medium text-white/70 align-[1.1em] mr-1.5">GHS</span>
            {whole}<span className="text-white/50">{cents}</span>
          </p>
          {projectTitle && (
            <p className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs">
              <Briefcase size={13} aria-hidden="true" /> {projectTitle}
            </p>
          )}
        </div>

        {/* Breakdown */}
        <div className="px-6 sm:px-8 pt-6 pb-7">
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between"><dt className="text-gray-500">Project budget</dt><dd className="font-medium text-gray-900 tabular-nums">{money(budget)}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-gray-500">Deposit <span className="text-gray-400">(60%)</span></dt><dd className="font-medium text-gray-900 tabular-nums">{money(deposit)}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-gray-500">Processing fee <span className="text-gray-400">(1.5% + GHS 0.50)</span></dt><dd className="font-medium text-gray-900 tabular-nums">{money(fee)}</dd></div>
            <div className="flex items-center justify-between rounded-2xl bg-[#004fa2]/[0.05] px-4 py-3 -mx-4">
              <dt className="font-semibold text-gray-900">Total to pay now</dt>
              <dd className="text-base font-semibold text-[#004fa2] tabular-nums">{money(total)}</dd>
            </div>
          </dl>

          <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
            <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>The remaining <strong className="font-semibold">{money(balance)}</strong> (40%) is paid later, not today.</span>
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-3">
            <button type="button" onClick={onEdit} disabled={leaving} className="order-2 sm:order-1 rounded-full border border-gray-200 hover:bg-gray-50 px-5 py-3 text-sm font-semibold text-gray-800 transition-colors disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
              Edit details
            </button>
            <button
              ref={payRef}
              type="button"
              onClick={pay}
              disabled={leaving}
              className="order-1 sm:order-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#004fa2] hover:bg-[#003d7a] text-white px-5 py-3 text-sm font-semibold transition-colors disabled:opacity-80 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90"
            >
              {leaving
                ? <><Loader2 size={16} className="animate-spin" aria-hidden="true" /> Opening Paystack…</>
                : <><Lock size={15} aria-hidden="true" /> Pay {money(total)}</>}
            </button>
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-gray-400">
            <ShieldCheck size={14} aria-hidden="true" /> You pay on Paystack's secure page. We never see your card or MoMo PIN.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSummaryDialog;
