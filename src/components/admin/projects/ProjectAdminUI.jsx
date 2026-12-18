/**
 * Shared pieces for the admin Projects screens (C-072): pills, avatar, tabs, search,
 * the actions menu and the approve/reject dialog. Lucide icons only.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Building2, Check, ChevronDown, Loader2, MoreHorizontal, Search, X } from 'lucide-react';
import { initialsOf } from '../../../utils/projectAdmin';
import { PACKAGE, PROJECT_STATUS, REQUEST_STATUS } from './projectAdminConfig';

export const Pill = ({ config, className = '' }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${config.pill} ${className}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} aria-hidden="true" />
    {config.label}
  </span>
);

export const RequestStatusPill = ({ status }) => <Pill config={REQUEST_STATUS[status] || REQUEST_STATUS.pending} />;
export const ProjectStatusPill = ({ status, className }) => (
  <Pill config={PROJECT_STATUS[status] || PROJECT_STATUS.draft} className={className} />
);

export const PackagePill = ({ packageType }) => {
  const p = PACKAGE[packageType] || { label: packageType || 'Unknown', icon: Building2 };
  const Icon = p.icon;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-700 whitespace-nowrap">
      <Icon size={13} className="text-gray-400" aria-hidden="true" />
      {p.label}
    </span>
  );
};

export const Avatar = ({ name, size = 'md' }) => {
  const s = size === 'lg' ? 'w-14 h-14 text-lg' : size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';
  return (
    <span className={`${s} shrink-0 rounded-full bg-[#004fa2]/10 text-[#004fa2] font-semibold flex items-center justify-center`} aria-hidden="true">
      {initialsOf(name)}
    </span>
  );
};

/** Grey track with a white active tab (same as the header tabs). */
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

/**
 * Click-to-open actions menu (works with keyboard: Enter opens, Esc closes, Tab moves).
 * items: [{ label, icon, onClick, danger, disabled, reason }]
 */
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

/** Approve / reject dialog. decision = 'approved' | 'rejected'. */
export const ReviewDialog = ({ request, decision, saving, onCancel, onConfirm }) => {
  const [notes, setNotes] = useState('');
  const cancelRef = useRef(null);
  const approve = decision === 'approved';

  useEffect(() => { cancelRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !saving) onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel, saving]);

  if (!request) return null;
  const Icon = approve ? Check : X;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-gray-900/40 p-0 sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) onCancel(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="review-title" className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <span className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${approve ? 'bg-[#004fa2]/10 text-[#004fa2]' : 'bg-red-50 text-red-600'}`}>
            <Icon size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="review-title" className="text-lg font-semibold text-gray-900">{approve ? 'Approve this request?' : 'Reject this request?'}</h2>
            <p className="mt-1 text-sm text-gray-500">
              <span className="font-medium text-gray-700">{request.projectTitle}</span> from {request.fullName}
            </p>
          </div>
        </div>

        <label className="mt-6 block">
          <span className="text-sm font-medium text-gray-700">{approve ? 'Note for the team' : 'Reason'}</span>
          <span className="text-xs text-gray-400"> · {approve ? 'optional' : 'recommended'}</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder={approve ? 'Anything the team should know…' : 'Why is this request being rejected?'}
            className="mt-2 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15"
          />
          <span className="block text-right text-xs text-gray-400">{notes.length}/500</span>
        </label>

        <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-full border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(notes)}
            disabled={saving}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 disabled:opacity-70 ${
              approve ? 'bg-[#004fa2] hover:bg-[#003f82]' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {saving ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Icon size={15} aria-hidden="true" />}
            {saving ? 'Saving…' : approve ? 'Approve request' : 'Reject request'}
          </button>
        </div>
      </div>
    </div>
  );
};
