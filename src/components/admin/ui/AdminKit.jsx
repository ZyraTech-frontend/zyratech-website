/**
 * Admin UI kit (C-072/C-073): the building blocks of the redesigned admin screens -
 * soft grey page, big rounded white cards, Zyra blue #004fa2 as the one accent, Lucide icons only.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Loader2, MoreHorizontal, Search, X,
} from 'lucide-react';
import PageIntro from '../layout/PageIntro';
import { initialsOf } from '../../../utils/projectAdmin';

export const Pill = ({ config, className = '' }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${config.pill} ${className}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} aria-hidden="true" />
    {config.label}
  </span>
);

export const Avatar = ({ name, src, size = 'md', muted = false, onBlue = false }) => {
  const [broken, setBroken] = useState(false);
  const s = size === 'xl' ? 'w-20 h-20 text-2xl' : size === 'lg' ? 'w-14 h-14 text-lg' : size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  const tone = onBlue ? 'bg-white text-[#004fa2]' : muted ? 'bg-gray-100 text-gray-400' : 'bg-[#004fa2]/10 text-[#004fa2]';
  return (
    <span className={`${s} shrink-0 overflow-hidden rounded-full font-semibold flex items-center justify-center ${tone}`} aria-hidden="true">
      {src && !broken
        ? <img src={src} alt="" className={`h-full w-full object-cover ${muted ? 'grayscale opacity-60' : ''}`} onError={() => setBroken(true)} />
        : initialsOf(name)}
    </span>
  );
};

export const Tabs = ({ items, value, onChange, label }) => (
  <div role="tablist" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-full bg-gray-100 p-1">
    {items.map((t) => {
      const active = t.value === value;
      return (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(t.value)}
          className={`shrink-0 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 ${
            active ? 'bg-white text-gray-900 shadow-[0_1px_2px_rgba(16,24,40,0.08)]' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          {t.label}
          {t.count !== undefined && (
            <span className={`text-xs tabular-nums ${active ? 'text-[#004fa2]' : 'text-gray-400'}`}>{t.count}</span>
          )}
        </button>
      );
    })}
  </div>
);

export const SearchInput = ({ value, onChange, placeholder, label }) => (
  <label className="relative flex-1 min-w-[200px]">
    <span className="sr-only">{label || placeholder}</span>
    <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15 transition"
    />
  </label>
);

export const Select = ({ value, onChange, options, label }) => (
  <label className="relative">
    <span className="sr-only">{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="appearance-none rounded-full border border-gray-200 bg-white py-2.5 pl-4 pr-10 text-sm text-gray-700 outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15 transition"
    >
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    <ChevronDown size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
  </label>
);

export const ActionsMenu = ({ items, label = 'More actions' }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); buttonRef.current?.focus(); } };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors"
      >
        <MoreHorizontal size={18} aria-hidden="true" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-1 w-48 rounded-2xl bg-white p-1.5 shadow-[0_12px_32px_rgba(16,24,40,0.14)] ring-1 ring-black/5">
          {items.filter(Boolean).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                title={item.disabled ? item.reason : undefined}
                onClick={() => { setOpen(false); item.onClick(); }}
                className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-left outline-none transition-colors disabled:opacity-40 disabled:cursor-not-allowed focus-visible:bg-gray-100 ${
                  item.danger ? 'text-red-600 hover:bg-red-50' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {Icon && <Icon size={15} aria-hidden="true" />}
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};


/** Page title area, placed above the rail via PageIntro (C-073). */
export const PageHeader = ({ title, subtitle, actions, back, eyebrow }) => (
  <PageIntro>
    <div className="max-w-[1480px] pt-1 pb-6 space-y-5">
      {back}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <div className="mb-2 flex flex-wrap items-center gap-2">{eyebrow}</div>}
          <h1 className="text-[30px] sm:text-[40px] leading-[1.1] font-medium text-gray-900 tracking-[-0.02em] break-words">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-gray-500">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  </PageIntro>
);

export const BackLink = ({ to, label }) => (
  <Link to={to} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-gray-700 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors">
    <ArrowLeft size={15} aria-hidden="true" /> {label}
  </Link>
);

const BTN = {
  primary: 'bg-[#004fa2] text-white hover:bg-[#003f82] focus-visible:ring-inset focus-visible:ring-white/90',
  secondary: 'bg-white text-gray-700 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ring-1 ring-gray-200 hover:text-[#004fa2] focus-visible:ring-[#004fa2]/30',
  danger: 'bg-white text-red-600 ring-1 ring-red-100 hover:bg-red-50 focus-visible:ring-red-300',
  ghost: 'text-[#004fa2] hover:bg-[#004fa2]/5 focus-visible:ring-[#004fa2]/30',
};

/** Rounded button. variant: primary | secondary | danger | ghost. */
export const Button = ({ variant = 'secondary', icon: Icon, loading, children, className = '', ...rest }) => (
  <button
    type="button"
    {...rest}
    className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${BTN[variant]} ${className}`}
  >
    {loading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : Icon && <Icon size={16} aria-hidden="true" />}
    {children}
  </button>
);

/** Row of summary numbers; the first one is the blue card. items: [{label, value, sub, onClick, active}] */
export const StatRow = ({ items }) => (
  <div className={`grid grid-cols-2 gap-5 ${items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
    {items.map((s, i) => {
      const blue = i === 0;
      const Tag = s.onClick ? 'button' : 'section';
      return (
        <Tag
          key={s.label}
          {...(s.onClick ? { type: 'button', onClick: s.onClick, 'aria-pressed': !!s.active } : {})}
          className={`rounded-3xl p-5 text-left outline-none transition-shadow ${
            blue ? 'bg-[#004fa2] text-white focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90'
              : `bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 ${s.active ? 'ring-2 ring-[#004fa2]/40' : ''} ${s.onClick ? 'hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)]' : ''}`
          }`}
        >
          <p className={`text-sm ${blue ? 'text-white/70' : 'text-gray-500'}`}>{s.label}</p>
          <p className={`mt-2 text-4xl font-medium tabular-nums tracking-tight ${blue ? '' : 'text-gray-900'}`}>{s.value}</p>
          {s.sub && <p className={`mt-1 text-xs ${blue ? 'text-white/60' : 'text-gray-400'}`}>{s.sub}</p>}
        </Tag>
      );
    })}
  </div>
);

/** White card with the filter bar. */
export const Toolbar = ({ children }) => (
  <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col xl:flex-row xl:items-center gap-3">
    {children}
  </section>
);

export const Pager = ({ page, total, perPage, onPage }) => {
  const pages = Math.max(1, Math.ceil(total / perPage));
  if (total === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="text-gray-500">{(page - 1) * perPage + 1}–{Math.min(page * perPage, total)} of {total}</p>
      {pages > 1 && (
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)} className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          <span className="px-2 text-gray-600 tabular-nums">Page {page} of {pages}</span>
          <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => onPage(page + 1)} className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

/** Label + value used on detail screens. */
export const Field = ({ icon: Icon, label, children, mono }) => (
  <div className="min-w-0">
    <p className="flex items-center gap-1.5 text-xs text-gray-500">{Icon && <Icon size={13} aria-hidden="true" />}{label}</p>
    <div className={`mt-1 text-sm font-medium text-gray-900 break-words ${mono ? 'font-mono text-[13px]' : ''}`}>{children ?? '—'}</div>
  </div>
);

/** Centered dialog (bottom sheet on phones). Esc and backdrop close it. */
export const Dialog = ({ open, onClose, labelledBy, children, size = 'md' }) => {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  const w = size === 'lg' ? 'sm:max-w-3xl' : 'sm:max-w-xl';
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-gray-900/40 p-0 sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby={labelledBy} className={`relative w-full ${w} max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-white shadow-2xl`}>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
          <X size={17} aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
};

/** Copy-to-clipboard chip. */
export const CopyChip = ({ value, label = 'Copy', mono = true }) => {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => { try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* blocked */ } }}
      aria-label={label}
      className={`inline-flex max-w-full items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-xs text-gray-600 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 ${mono ? 'font-mono' : ''}`}
    >
      <span className="truncate">{value}</span>
      {done ? <Check size={13} className="shrink-0" aria-hidden="true" /> : <Copy size={13} className="shrink-0" aria-hidden="true" />}
    </button>
  );
};
