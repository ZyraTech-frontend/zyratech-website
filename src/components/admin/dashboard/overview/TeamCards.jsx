/**
 * Team dashboard cards (Media, Training, CAO, Software…). Real pictures and counts from the team's own content;
 * when a record has no picture, a soft blue panel with a Lucide icon stands in. Nothing is made up.
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageOff } from 'lucide-react';
import { Card, CardHeader, CornerLink, BRAND } from './OverviewCards';
import { compactAmount } from '../../../../utils/dashboardOverview';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

/** A real picture, or a soft panel with an icon if there is none or it fails to load. */
export const Thumb = ({ src, alt = '', icon: Icon = ImageOff, className = '', dark = false }) => {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
  }
  return (
    <div className={`flex items-center justify-center ${dark ? 'bg-white/10 text-white/70' : 'bg-[#004fa2]/[0.06] text-[#004fa2]/60'} ${className}`} aria-hidden="true">
      <Icon size={20} />
    </div>
  );
};

/** Big blue welcome card for a team: team name, the month's main figure and the team's latest pictures. */
export const TeamHeroCard = ({ team, figureLabel, figure, note, images = [], fallbackIcons = [], linkTo }) => {
  const pics = images.slice(0, 4);
  // Fallback tiles: { icon, value, label } - real figures shown on a soft panel when the team has no pictures.
  const tiles = pics.length > 0 ? pics : fallbackIcons.slice(0, 3).map((f) => (typeof f === 'function' || f?.render ? { icon: f } : f));
  return (
    <section className="relative overflow-hidden rounded-3xl text-white p-6 sm:p-7" style={{ background: BRAND }}>
      <div className="absolute -right-16 -top-24 w-72 h-72 rounded-full bg-white/[0.07]" aria-hidden="true" />
      <div className="absolute right-40 -bottom-28 w-56 h-56 rounded-full bg-white/[0.05]" aria-hidden="true" />
      <div className="relative grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-5">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium">{team}</span>
          <p className="mt-5 text-sm text-white/70">{figureLabel}</p>
          <p className="text-[44px] leading-none font-semibold tracking-tight mt-1 tabular-nums">{Number(figure || 0).toLocaleString('en-US')}</p>
          {note && <p className="mt-3 text-sm text-white/80">{note}</p>}
          {linkTo && (
            <Link to={linkTo.to} className="mt-5 inline-flex items-center gap-2 rounded-full bg-white text-[#004fa2] px-4 py-2 text-sm font-semibold hover:bg-white/90 transition-colors">
              {linkTo.label}
            </Link>
          )}
        </div>
        <div className="md:col-span-7">
          <div className={`grid items-start gap-3 ${tiles.length >= 4 ? 'grid-cols-4' : tiles.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {tiles.map((t, i) => (
              <div key={i} className={`rounded-2xl overflow-hidden ring-1 ring-white/15 ${i % 2 ? 'mt-6' : ''}`}>
                {t.src || t.value === undefined ? (
                  <Thumb src={t.src} alt={t.alt} icon={t.icon} dark className="w-full h-32 sm:h-40 block" />
                ) : (
                  <div className="h-32 sm:h-40 bg-white/10 p-4 flex flex-col justify-between">
                    <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center"><t.icon size={17} aria-hidden="true" /></span>
                    <span>
                      <span className="block text-[28px] leading-none font-semibold tabular-nums">{Number(t.value || 0).toLocaleString('en-US')}</span>
                      <span className="block text-xs text-white/75 mt-1.5">{t.label}</span>
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/** Small monthly bar chart (counts). */
export const MonthlyCountCard = ({ title, subtitle, series, linkTo }) => {
  const max = Math.max(1, ...series.map((s) => s.count));
  const last = series.length - 1;
  const empty = series.every((s) => s.count === 0);
  return (
    <Card className="h-full flex flex-col">
      <CardHeader title={title} subtitle={subtitle}><CornerLink to={linkTo} label={`Open ${title.toLowerCase()}`} /></CardHeader>
      {empty ? (
        <p className="flex-1 flex items-center justify-center text-sm text-gray-500 py-8">Nothing in the last {series.length} months yet.</p>
      ) : (
        <div className="flex-1 flex items-end justify-between gap-2 min-h-[170px] pt-6">
          {series.map((s, i) => (
            <div key={`${s.label}-${s.year}`} className="flex-1 h-full flex flex-col items-center justify-end min-w-0">
              <span className={`text-[11px] mb-1.5 tabular-nums ${i === last ? 'text-[#004fa2] font-semibold' : 'text-gray-400'}`}>{compactAmount(s.count)}</span>
              <div
                className="w-full max-w-[36px] rounded-xl"
                style={{
                  height: `${Math.max(6, (s.count / max) * 100)}%`,
                  background: i === last ? BRAND : 'repeating-linear-gradient(135deg, #d6e4f4 0px, #d6e4f4 5px, #e8f0f9 5px, #e8f0f9 10px)',
                }}
                title={`${s.label} ${s.year}: ${s.count}`}
              />
              <span className={`mt-2 text-[10px] uppercase tracking-wide ${i === last ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>{s.label}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

/** Ranked horizontal bars, e.g. the courses with the most applications. */
export const RankedBarsCard = ({ title, subtitle, rows, linkTo, empty = 'Nothing to show yet.' }) => {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Card className="h-full">
      <CardHeader title={title} subtitle={subtitle}><CornerLink to={linkTo} label={`Open ${title.toLowerCase()}`} /></CardHeader>
      {rows.length === 0 ? <p className="text-sm text-gray-500 text-center py-8">{empty}</p> : (
        <ul className="space-y-3.5">
          {rows.map((r, i) => (
            <li key={r.label}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-700 truncate">{r.label}</span>
                <span className="font-semibold text-gray-900 tabular-nums">{r.count}</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 mt-1.5 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${(r.count / max) * 100}%`, background: i === 0 ? BRAND : '#7fa7d4' }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

/** Picture grid, e.g. latest gallery albums or portfolio projects. */
export const PictureGridCard = ({ title, subtitle, items, linkTo, icon, wide = false, empty = 'Nothing here yet.' }) => (
  <Card className="h-full">
    <CardHeader title={title} subtitle={subtitle}><CornerLink to={linkTo} label={`Open ${title.toLowerCase()}`} /></CardHeader>
    {items.length === 0 ? <p className="text-sm text-gray-500 text-center py-8">{empty}</p> : (
      <div className={`grid grid-cols-2 sm:grid-cols-3 ${wide ? 'lg:grid-cols-6' : ''} gap-3`}>
        {items.map((it) => (
          <Link key={it.key} to={it.to} className="group block">
            <div className="rounded-2xl overflow-hidden">
              <Thumb src={it.src} alt={it.title} icon={icon} className="w-full h-28 group-hover:scale-[1.03] transition-transform duration-300" />
            </div>
            <p className="mt-2 text-sm text-gray-800 truncate">{it.title}</p>
            {it.meta && <p className="text-[11px] text-gray-400 truncate">{it.meta}</p>}
          </Link>
        ))}
      </div>
    )}
  </Card>
);

const STATUS_PILL = {
  green: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  gray: 'bg-gray-100 text-gray-600',
  blue: 'bg-[#004fa2]/[0.07] text-[#004fa2]',
};

/** List with a picture per row, e.g. recent blog articles or courses. */
export const PictureListCard = ({ title, subtitle, rows, linkTo, icon, empty = 'Nothing here yet.' }) => (
  <Card className="h-full">
    <CardHeader title={title} subtitle={subtitle}><CornerLink to={linkTo} label={`Open ${title.toLowerCase()}`} /></CardHeader>
    {rows.length === 0 ? <p className="text-sm text-gray-500 text-center py-8">{empty}</p> : (
      <ul className="space-y-1">
        {rows.map((r) => (
          <li key={r.key}>
            <Link to={r.to} className="flex items-center gap-3.5 rounded-2xl p-2 -mx-2 hover:bg-gray-50 transition-colors">
              <Thumb src={r.src} alt={r.title} icon={icon} className="w-16 h-12 rounded-xl shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 truncate">{r.title}</p>
                <p className="text-[11px] text-gray-400 truncate">{r.meta}</p>
              </div>
              {r.pill && <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${STATUS_PILL[r.pill.tone] || STATUS_PILL.gray}`}>{r.pill.label}</span>}
            </Link>
          </li>
        ))}
      </ul>
    )}
  </Card>
);

/** One stacked bar with a legend, e.g. project requests by stage. */
export const StageSplitCard = ({ title, subtitle, stages, linkTo }) => {
  const total = stages.reduce((n, s) => n + s.count, 0);
  const colors = [BRAND, '#7fa7d4', '#d6e4f4'];
  return (
    <Card className="h-full">
      <CardHeader title={title} subtitle={subtitle}><CornerLink to={linkTo} label={`Open ${title.toLowerCase()}`} /></CardHeader>
      <p className="text-[32px] font-semibold text-gray-900 leading-none tabular-nums">{total}</p>
      <p className="text-xs text-gray-400 mt-1">requests in total</p>
      <div className="flex h-3 rounded-full overflow-hidden bg-gray-100 mt-5">
        {total > 0 && stages.map((s, i) => <div key={s.key} style={{ width: `${(s.count / total) * 100}%`, background: colors[i] }} />)}
      </div>
      <ul className="mt-5 space-y-2.5">
        {stages.map((s, i) => (
          <li key={s.key} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-gray-600"><span className="w-2.5 h-2.5 rounded-full" style={{ background: colors[i] }} aria-hidden="true" />{s.label}</span>
            <span className="font-semibold text-gray-900 tabular-nums">{s.count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
};

/** Newest contact messages: name, subject and date only. */
export const InboxPreviewCard = ({ rows, linkTo }) => (
  <Card className="h-full">
    <CardHeader title="Newest messages" subtitle="From the contact form"><CornerLink to={linkTo} label="Open contact inquiries" /></CardHeader>
    {rows.length === 0 ? <p className="text-sm text-gray-500 text-center py-8">No unread messages.</p> : (
      <ul className="divide-y divide-gray-100">
        {rows.map((r) => (
          <li key={r.key} className="flex items-center gap-3 py-2.5">
            <span className="w-9 h-9 rounded-full bg-[#004fa2]/[0.07] text-[#004fa2] text-xs font-semibold flex items-center justify-center shrink-0">
              {(r.name || '?').trim().charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 truncate">{r.name}</p>
              <p className="text-[11px] text-gray-500 truncate">{r.subject}</p>
            </div>
            <span className="text-[11px] text-gray-400 whitespace-nowrap">{fmtDate(r.date)}</span>
          </li>
        ))}
      </ul>
    )}
  </Card>
);
