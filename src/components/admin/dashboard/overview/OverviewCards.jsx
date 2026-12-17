/**
 * Admin dashboard overview cards - clean layout: soft grey page, big rounded white cards,
 * Zyra blue (#004fa2) as the only accent. Real data only; nothing here makes numbers up.
 */
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BarChart3, CheckCircle2, ChevronRight, Wallet } from 'lucide-react';
import {
  compactAmount, formatGHS, paymentStatus, sourceShares, splitMoney, trendWindow,
} from '../../../../utils/dashboardOverview';

export const BRAND = '#004fa2';

/* ---------- building blocks ---------- */

export const Card = ({ className = '', children, ...rest }) => (
  <section className={`bg-white rounded-3xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`} {...rest}>
    {children}
  </section>
);

export const CornerLink = ({ to, label }) =>
  to ? (
    <Link
      to={to}
      aria-label={label}
      title={label}
      className="w-9 h-9 shrink-0 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-[#004fa2] hover:border-[#004fa2]/30 hover:bg-[#004fa2]/5 transition-colors"
    >
      <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  ) : null;

export const CardHeader = ({ title, subtitle, icon: Icon, children }) => (
  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
    <div className="flex items-center gap-3 min-w-[150px] flex-1">
      {Icon && (
        <span className="w-9 h-9 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center shrink-0">
          <Icon size={16} aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-gray-900 truncate">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5 truncate">{subtitle}</p>}
      </div>
    </div>
    <div className="flex items-center gap-2 shrink-0 ml-auto">{children}</div>
  </div>
);

/** Big money with lighter decimals: GHS 148,327.31 */
export const Money = ({ value, className = '', currencyClass = 'text-gray-400', centsClass = 'text-gray-400' }) => {
  const { whole, cents } = splitMoney(value);
  return (
    <span className={`tabular-nums tracking-tight ${className}`}>
      <span className={`text-[0.45em] font-medium align-[0.6em] mr-1 ${currencyClass}`}>GHS</span>
      {whole}
      <span className={centsClass}>{cents}</span>
    </span>
  );
};

const TONE_DOT = { green: 'bg-emerald-500', amber: 'bg-amber-400', red: 'bg-red-500', gray: 'bg-gray-300' };

const Delta = ({ pct }) => {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) {
    return <span className="text-[11px] text-gray-400">No figure for last month</span>;
  }
  const up = pct >= 0;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
      {up ? '+' : ''}{pct.toFixed(1)}%
    </span>
  );
};

const Unavailable = ({ text = "Couldn't load these figures. Use Refresh to try again." }) => (
  <p className="text-sm text-gray-500 py-6 text-center">{text}</p>
);

/* ---------- revenue ---------- */

export const RevenueHeroCard = ({ total, paidCount, failed, linkTo }) => (
  <Card>
    <CardHeader title="Total revenue" subtitle="All completed payments">
      <CornerLink to={linkTo} label="Open payments" />
    </CardHeader>
    {failed ? <Unavailable /> : (
      <div className="relative overflow-hidden rounded-2xl p-5 text-white" style={{ background: BRAND }}>
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" aria-hidden="true" />
        <div className="absolute -right-4 -bottom-16 w-32 h-32 rounded-full bg-white/5" aria-hidden="true" />
        <div className="relative flex items-center justify-between text-xs text-white/70">
          <span className="font-semibold tracking-wide">ZYRA TECH HUB</span>
          <Wallet size={16} aria-hidden="true" />
        </div>
        <p className="relative mt-6 text-[11px] text-white/70">Received</p>
        <Money value={total} className="relative block text-[32px] leading-tight font-semibold" currencyClass="text-white/70" centsClass="text-white/50" />
        <p className="relative mt-4 text-[11px] text-white/70">
          {Number(paidCount) > 0 ? `${Number(paidCount).toLocaleString('en-US')} paid payments` : 'No paid payments yet'}
        </p>
      </div>
    )}
  </Card>
);

export const ThisMonthCard = ({ thisMonth, pct, failed }) => (
  <Card className="flex items-center justify-between gap-3">
    <div className="min-w-0">
      <p className="text-xs text-gray-400">This month</p>
      {failed ? <p className="text-sm text-gray-500 mt-1">Not available</p> : (
        <Money value={thisMonth} className="block text-2xl font-semibold text-gray-900 mt-1" />
      )}
    </div>
    {!failed && (
      <div className="text-right">
        <Delta pct={pct} />
        <p className="text-[11px] text-gray-400 mt-1">vs last month</p>
      </div>
    )}
  </Card>
);

const STRIPES = 'repeating-linear-gradient(135deg, #d6e4f4 0px, #d6e4f4 5px, #e8f0f9 5px, #e8f0f9 10px)';

export const RevenueTrendCard = ({ trend, failed, linkTo }) => {
  const [months, setMonths] = useState(6);
  const data = useMemo(() => trendWindow(trend, months), [trend, months]);
  const [active, setActive] = useState(null);
  const max = Math.max(1, ...data.map((d) => d.amount));
  const ticks = [max, max * 0.66, max * 0.33, 0];
  const highlighted = active ?? data.length - 1;
  const empty = data.every((d) => d.amount === 0);

  return (
    <Card className="flex flex-col h-full">
      <CardHeader title="Revenue trend" subtitle="Paid revenue per month" icon={BarChart3}>
        <div className="flex bg-gray-100 rounded-full p-1" role="group" aria-label="Period">
          {[6, 12].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMonths(m); setActive(null); }}
              aria-pressed={months === m}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${months === m ? 'bg-[#004fa2] text-white shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}
            >
              {m === 6 ? '6 months' : '12 months'}
            </button>
          ))}
        </div>
        <CornerLink to={linkTo} label="Open analytics" />
      </CardHeader>

      {failed ? <Unavailable /> : empty ? (
        <p className="flex-1 flex items-center justify-center text-sm text-gray-500 py-10">No paid revenue in this period yet.</p>
      ) : (
        <div className="flex-1 flex gap-3 min-h-[220px]" onMouseLeave={() => setActive(null)}>
          <div className="flex flex-col justify-between text-[10px] text-gray-400 pb-6 text-right w-8 shrink-0" aria-hidden="true">
            {ticks.map((t, i) => <span key={i}>{compactAmount(t)}</span>)}
          </div>
          <div className="flex-1 flex items-end justify-between gap-1.5 sm:gap-2.5">
            {data.map((d, i) => {
              const h = Math.max(8, (d.amount / max) * 100);
              const on = i === highlighted;
              return (
                <div key={`${d.label}-${d.year}`} className="flex-1 h-full flex flex-col items-center justify-end min-w-0">
                  <div className="relative w-full flex-1 flex items-end justify-center pt-8">
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onBlur={() => setActive(null)}
                      aria-label={`${d.label} ${d.year}: ${formatGHS(d.amount)}`}
                      className="relative w-full max-w-[40px] rounded-xl transition-[height] duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40"
                      style={{ height: `${h}%`, background: on ? BRAND : STRIPES }}
                    >
                      {on && (
                        <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#004fa2] text-white text-[10px] font-semibold px-2 py-0.5 shadow">
                          {compactAmount(d.amount)}
                        </span>
                      )}
                      {on && <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white border-[3px] border-[#004fa2]" aria-hidden="true" />}
                    </button>
                  </div>
                  <span className={`mt-2 text-[10px] uppercase tracking-wide ${on ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
};

export const RevenueSourcesCard = ({ bySource, refunds, failed, linkTo }) => {
  const s = sourceShares(bySource);
  const rows = [
    { label: 'Training courses', color: BRAND, ...s.training },
    { label: 'Projects', color: '#7fa7d4', ...s.projects },
  ];
  return (
    <Card className="flex flex-col h-full">
      <CardHeader title="Revenue sources" subtitle="Where the money comes from">
        <CornerLink to={linkTo} label="Open payments" />
      </CardHeader>
      {failed ? <Unavailable /> : (
        <>
          <div className="space-y-4">
            {rows.map((r) => (
              <div key={r.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-gray-600">
                    <span className="w-2 h-2 rounded-full" style={{ background: r.color }} aria-hidden="true" />
                    {r.label}
                  </span>
                  <span className="text-xs text-gray-400">{r.pct.toFixed(0)}%</span>
                </div>
                <p className="text-lg font-semibold text-gray-900 tabular-nums mt-0.5">{formatGHS(r.amount)}</p>
                <div className="h-1.5 rounded-full bg-gray-100 mt-1.5 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${r.pct}%`, background: r.color }} />
                </div>
              </div>
            ))}
          </div>
          {refunds && (
            <div className="mt-auto pt-4">
              <div className="rounded-2xl bg-gray-50 p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Refunds</p>
                  <p className="text-base font-semibold text-gray-900 tabular-nums">{formatGHS(refunds.amount)}</p>
                </div>
                <p className="text-[11px] text-gray-500 text-right">
                  {refunds.count || 0} refund{refunds.count === 1 ? '' : 's'}
                  {refunds.pending > 0 && <><br />{refunds.pending} in progress</>}
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
};

/* ---------- counts, attention, tables ---------- */

export const CountTile = ({ label, value, sub, icon: Icon, to }) => {
  const body = (
    <>
      <div className="flex items-start justify-between">
        <span className="w-10 h-10 rounded-2xl bg-[#004fa2]/[0.07] text-[#004fa2] flex items-center justify-center">
          <Icon size={18} aria-hidden="true" />
        </span>
        {to && (
          <span className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 group-hover:text-[#004fa2] group-hover:border-[#004fa2]/30 transition-colors" aria-hidden="true">
            <ArrowUpRight size={14} />
          </span>
        )}
      </div>
      <p className="text-xs text-gray-500 mt-4">{label}</p>
      <p className="text-[26px] leading-tight font-semibold text-gray-900 tabular-nums">{Number(value || 0).toLocaleString('en-US')}</p>
      {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
    </>
  );
  const cls = 'group block bg-white rounded-3xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow';
  return to
    ? <Link to={to} className={`${cls} hover:shadow-[0_6px_20px_rgba(16,24,40,0.06)]`}>{body}</Link>
    : <div className={cls}>{body}</div>;
};

export const AttentionCard = ({ items }) => (
  <Card className="h-full">
    <CardHeader title="Needs attention" subtitle="Waiting for someone on the team">
      {items.length > 0 && (
        <span className="min-w-[28px] h-7 px-2 rounded-full bg-[#004fa2] text-white text-xs font-semibold flex items-center justify-center">
          {items.reduce((n, i) => n + i.count, 0)}
        </span>
      )}
    </CardHeader>
    {items.length === 0 ? (
      <div className="flex flex-col items-center justify-center text-center py-10">
        <CheckCircle2 className="text-emerald-500 mb-2" size={28} aria-hidden="true" />
        <p className="text-sm text-gray-600">All caught up. Nothing is waiting.</p>
      </div>
    ) : (
      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={item.key}>
            <Link to={item.path} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 hover:bg-gray-50 transition-colors">
              <span className="w-1.5 h-1.5 rounded-full bg-[#004fa2]" aria-hidden="true" />
              <span className="flex-1 text-sm text-gray-700 truncate">{item.label}</span>
              <span className="text-sm font-semibold text-gray-900 tabular-nums">{item.count}</span>
              <ChevronRight size={16} className="text-gray-300" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    )}
  </Card>
);

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '-');
const fmtTime = (d) => (d ? new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '');

export const RecentPaymentsCard = ({ rows, linkTo }) => (
  <Card>
    <CardHeader title="Recent payments" subtitle="Newest first">
      <CornerLink to={linkTo} label="Open all payments" />
    </CardHeader>
    {rows.length === 0 ? (
      <p className="text-sm text-gray-500 text-center py-10">No payments yet.</p>
    ) : (
      <div className="overflow-x-auto -mx-2">
        <table className="w-full text-sm min-w-[560px]">
          <thead>
            <tr className="text-left text-[11px] text-gray-400">
              <th className="font-medium px-2 pb-2">Name</th>
              <th className="font-medium px-2 pb-2">Date</th>
              <th className="font-medium px-2 pb-2">Status</th>
              <th className="font-medium px-2 pb-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const st = paymentStatus(r.status);
              return (
                <tr key={r.reference || `${r.name}-${r.date}`} className="group">
                  <td className="px-2 py-2.5 rounded-l-2xl group-hover:bg-gray-50">
                    <Link to={r.reference ? `/admin/payments/${encodeURIComponent(r.reference)}` : '/admin/payments'} className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[#004fa2]/[0.07] text-[#004fa2] text-xs font-semibold flex items-center justify-center shrink-0">
                        {(r.name || '?').trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium text-gray-900 truncate max-w-[200px]">{r.name}</span>
                        <span className="block text-[11px] text-gray-400 truncate max-w-[200px]">{r.item}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-2 py-2.5 text-gray-600 whitespace-nowrap group-hover:bg-gray-50">
                    {fmtDate(r.date)}<span className="block text-[11px] text-gray-400">{fmtTime(r.date)}</span>
                  </td>
                  <td className="px-2 py-2.5 group-hover:bg-gray-50">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2.5 py-0.5 text-xs text-gray-700 whitespace-nowrap">
                      <span className={`w-1.5 h-1.5 rounded-full ${TONE_DOT[st.tone]}`} aria-hidden="true" />
                      {st.label}
                    </span>
                  </td>
                  <td className="px-2 py-2.5 rounded-r-2xl text-right font-semibold text-gray-900 tabular-nums whitespace-nowrap group-hover:bg-gray-50">
                    {formatGHS(r.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </Card>
);

export const RecentActivityCard = ({ items }) => (
  <Card>
    <CardHeader title="Recent activity" subtitle="Latest things that came in" />
    {items.length === 0 ? (
      <p className="text-sm text-gray-500 text-center py-10">Nothing new yet.</p>
    ) : (
      <ul className="divide-y divide-gray-100">
        {items.map((a, i) => (
          <li key={i} className="flex items-center gap-3 py-2.5">
            <span className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold flex items-center justify-center shrink-0">
              {(a.user || '?').trim().charAt(0).toUpperCase()}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900 truncate">{a.title}</p>
              <p className="text-[11px] text-gray-400 truncate">{a.description || a.user}</p>
            </div>
            <span className="text-[11px] text-gray-400 whitespace-nowrap">{fmtDate(a.timestamp)}</span>
          </li>
        ))}
      </ul>
    )}
  </Card>
);

/** Shortcuts to the pages this admin may open, grouped by section. */
export const ShortcutsCard = ({ items }) => (
  <Card>
    <CardHeader title="Your pages" subtitle="Everything you can open" />
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link key={item.to} to={item.to} className="group flex items-center gap-3 rounded-2xl border border-gray-100 px-3 py-2.5 hover:border-[#004fa2]/25 hover:bg-[#004fa2]/[0.03] transition-colors">
            <span className="w-8 h-8 rounded-xl bg-gray-50 text-gray-500 group-hover:text-[#004fa2] flex items-center justify-center shrink-0">
              <Icon size={15} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm text-gray-800 truncate">{item.label}</span>
              <span className="block text-[11px] text-gray-400 truncate">{item.group}</span>
            </span>
          </Link>
        );
      })}
    </div>
  </Card>
);
