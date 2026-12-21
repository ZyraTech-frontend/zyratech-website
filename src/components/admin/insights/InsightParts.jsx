/**
 * Small pieces shared by the Insights screens (C-087): the sample-data banner, up/down change,
 * share bars (traffic sources, devices, countries) and a one-colour bar chart.
 */
import React from 'react';
import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';

export const SampleBanner = ({ children }) => (
  <div role="note" className="flex items-start gap-3 rounded-3xl bg-amber-50 p-4 sm:p-5 text-sm text-amber-900 ring-1 ring-amber-200/70">
    <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
    <p>
      <span className="font-semibold">Example numbers. </span>
      {children || 'This screen is not connected to visitor data yet, so everything here is a sample.'}{' '}
      Real visitor numbers are in{' '}
      <a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">Google Analytics</a>.
    </p>
  </div>
);

export const Delta = ({ value }) => {
  if (value === null || value === undefined) return null;
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-medium tabular-nums ${up ? 'text-emerald-600' : 'text-red-500'}`}>
      <Icon size={13} aria-hidden="true" />{Math.abs(value)}%
      <span className="sr-only">{up ? ' up' : ' down'}</span>
    </span>
  );
};

/** Rows with a label, a number, a share bar and an optional change. */
export const ShareList = ({ rows, unit = '' }) => (
  <ul className="space-y-4">
    {rows.map((r) => (
      <li key={r.label}>
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span className="text-gray-700 truncate">{r.label}</span>
          <span className="flex items-baseline gap-2 shrink-0">
            <span className="font-medium text-gray-900 tabular-nums">{Number(r.value).toLocaleString('en-GB')}{unit}</span>
            <Delta value={r.change} />
          </span>
        </div>
        <div className="mt-1.5 h-1.5 rounded-full bg-gray-100" role="img" aria-label={`${r.label} ${r.share}%`}>
          <div className="h-full rounded-full bg-[#004fa2]" style={{ width: `${Math.max(2, Math.min(100, r.share))}%` }} />
        </div>
        <p className="mt-1 text-xs text-gray-400">{r.share}%{r.note ? ` · ${r.note}` : ''}</p>
      </li>
    ))}
  </ul>
);

/** Simple vertical bars; the tallest day is the Zyra blue, the rest are soft. */
export const BarChart = ({ data, valueKey = 'views', labelKey = 'day' }) => {
  const max = Math.max(...data.map((d) => d[valueKey]), 1);
  const top = data.findIndex((d) => d[valueKey] === max);
  return (
    <div className="flex h-64 items-end gap-3 sm:gap-5" role="img" aria-label="Page views per day">
      {data.map((d, i) => (
        <div key={d[labelKey]} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
          <span className={`text-xs tabular-nums ${i === top ? 'font-medium text-gray-900' : 'text-gray-400'}`}>{Number(d[valueKey]).toLocaleString('en-GB')}</span>
          <div className={`w-full rounded-t-xl ${i === top ? 'bg-[#004fa2]' : 'bg-[#004fa2]/15'}`} style={{ height: `${Math.max(6, (d[valueKey] / max) * 100)}%` }} />
          <span className="text-xs text-gray-500">{d[labelKey]}</span>
        </div>
      ))}
    </div>
  );
};

/** A coloured segment bar: [{ value, className }] */
export const SplitBar = ({ parts, label }) => {
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-gray-100" role="img" aria-label={label}>
      {total > 0 && parts.map((p, i) => p.value > 0 && <div key={i} className={p.className} style={{ width: `${(p.value / total) * 100}%` }} />)}
    </div>
  );
};
