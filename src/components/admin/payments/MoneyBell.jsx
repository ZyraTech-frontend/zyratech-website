/**
 * Payment alerts bell in the admin top bar (C-141), for admins with Payments: refunds to send first, then what happened.
 * Layout after "Notifications — Untitled UI" on Dribbble, in the dashboard style.
 * Five states: loading (skeleton), empty, error (Try again; the last list stays), populated, offline (global banner).
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, Bell, CheckCircle2, ChevronRight, RotateCcw, UserX } from 'lucide-react';
import useMoneyAlerts from '../../../hooks/useMoneyAlerts';
import { formatGHS } from '../../../utils/dashboardOverview';
import { timeAgo } from '../../../utils/activityLogView';
import { bellCount } from '../../../utils/moneyAlerts';
import { DelayedSkeleton, SkeletonBox } from '../../states';

const LOOK = {
  payment: { icon: ArrowDownLeft, tone: 'bg-emerald-50 text-emerald-600', text: (e) => <><b className="font-medium text-gray-900">{e.name}</b> paid {formatGHS(e.amount)}</> },
  refund: { icon: RotateCcw, tone: 'bg-violet-50 text-violet-600', text: (e) => <><b className="font-medium text-gray-900">{e.name}</b> was refunded {formatGHS(e.amount)}</> },
  rejection: { icon: UserX, tone: 'bg-gray-100 text-gray-500', text: (e) => <><b className="font-medium text-gray-900">{e.name}</b> was rejected</> },
};
const MONEY = { due: 'Refund needed', refunded: 'Already refunded', kept: 'No refund', none: 'Nothing was paid' };
const ROW = 'flex items-start gap-3 rounded-2xl px-3 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30';
const SHOW_DUE = 4;

const MoneyBell = ({ userId }) => {
  const { data, error, loading, seen, markSeen, reload } = useMoneyAlerts(userId);
  const [open, setOpen] = useState(false);
  const [seenBefore, setSeenBefore] = useState([]);
  const ref = useRef(null);
  const button = useRef(null);
  const due = data?.refundsDue || [];
  const count = bellCount(data, seen);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const toggle = () => {
    if (!open) { setSeenBefore(seen); markSeen(); }
    setOpen((o) => !o);
  };
  const close = () => setOpen(false);

  return (
    <div className="sm:relative" ref={ref}>
      <button
        ref={button}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={`Payment alerts${count ? `, ${count} to look at` : ''}`}
        className="relative w-10 h-10 rounded-full flex items-center justify-center text-gray-600 hover:bg-[#f4f6f9] hover:text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors"
      >
        <Bell size={18} aria-hidden="true" />
        {count > 0 && (
          <span className={`absolute right-0 top-0 min-w-[18px] h-[18px] px-1 rounded-full text-white text-[10px] font-semibold leading-[18px] text-center ${due.length ? 'bg-red-600' : 'bg-[#004fa2]'}`} aria-hidden="true">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <section aria-label="Payment alerts" className="absolute left-4 right-4 sm:left-auto sm:right-0 top-[76px] sm:top-full sm:mt-2 sm:w-[400px] max-h-[75vh] overflow-y-auto bg-white rounded-3xl shadow-[0_12px_32px_rgba(16,24,40,0.14)] ring-1 ring-black/5 p-3 z-50 text-left">
          <h2 className="px-3 pt-2 pb-3 text-base font-semibold text-gray-900">Payment alerts</h2>

          {!data && loading && <DelayedSkeleton><div className="space-y-2 p-3">{[0, 1, 2].map((i) => <SkeletonBox key={i} className="h-12 rounded-2xl" />)}</div></DelayedSkeleton>}
          {error && !loading && (
            <div role="alert" className="mx-1 mb-2 flex items-center justify-between gap-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <span>{data ? "Couldn't check for new alerts." : "Couldn't load the alerts."}</span>
              <button type="button" onClick={reload} className="shrink-0 font-medium underline underline-offset-2">Try again</button>
            </div>
          )}

          {due.length > 0 && (
            <div className="mb-2 rounded-2xl bg-red-50/70 p-1.5">
              <h3 className="flex items-center justify-between px-3 pt-2 pb-1 text-sm font-medium text-red-700">Refund needed <span className="tabular-nums">{due.length}</span></h3>
              <ul>
                {due.slice(0, SHOW_DUE).map((d) => (
                  <li key={d.reference}>
                    <Link to={`/admin/payments/${d.reference}`} onClick={close} className={`${ROW} hover:bg-white`}>
                      <span className="min-w-0 flex-1 text-sm text-gray-600">
                        <span className="block truncate font-medium text-gray-900">{d.name}</span>
                        <span className="block truncate text-xs text-gray-500">{d.title}</span>
                        {d.problem && <span className="block text-xs text-red-700">The last refund didn&apos;t go through.</span>}
                      </span>
                      <span className="shrink-0 text-sm font-medium tabular-nums text-gray-900">{formatGHS(d.amount)}</span>
                      <ChevronRight size={16} className="mt-0.5 shrink-0 text-gray-400" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              {due.length > SHOW_DUE && <Link to="/admin/payments?status=refund_due" onClick={close} className="block px-3 py-2 text-sm font-medium text-[#004fa2]">See all {due.length}</Link>}
            </div>
          )}

          {data && data.feed.length === 0 && due.length === 0 && (
            <div className="flex flex-col items-center px-4 py-8 text-center">
              <CheckCircle2 className="mb-2 text-emerald-500" size={26} aria-hidden="true" />
              <p className="text-sm text-gray-600">No payments, rejections or refunds in the last 30 days.</p>
            </div>
          )}
          {data && data.feed.length > 0 && (
            <ul>
              {data.feed.map((e) => {
                const { icon: Icon, tone, text } = LOOK[e.type];
                const body = (
                  <>
                    <span className={`mt-0.5 w-8 h-8 shrink-0 rounded-full flex items-center justify-center ${tone}`}><Icon size={15} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1 text-sm text-gray-600">
                      <span className="block break-words">{text(e)}</span>
                      <span className="block truncate text-xs text-gray-500">{[e.title, e.type === 'rejection' && MONEY[e.money]].filter(Boolean).join(' · ')}</span>
                      <span className="block text-xs text-gray-400">{timeAgo(e.at)}</span>
                    </span>
                    {!seenBefore.includes(e.id) && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#004fa2]"><span className="sr-only">New</span></span>}
                  </>
                );
                return (
                  <li key={e.id}>
                    {e.reference
                      ? <Link to={`/admin/payments/${e.reference}`} onClick={close} className={`${ROW} hover:bg-gray-50`}>{body}</Link>
                      : <div className={ROW}>{body}</div>}
                  </li>
                );
              })}
            </ul>
          )}
          <Link to="/admin/payments" onClick={close} className="mt-1 block rounded-2xl px-3 py-2.5 text-center text-sm font-medium text-[#004fa2] hover:bg-gray-50">Open Payments</Link>
        </section>
      )}
    </div>
  );
};

export default MoneyBell;
