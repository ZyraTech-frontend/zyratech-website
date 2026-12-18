/**
 * Admin sign-in layout and fields (C-076): blue brand panel + clean form, Lucide icons only.
 * Used by the sign-in steps (LoginPage) and ResetPasswordPage.
 */
import React, { useState } from 'react';
import { AlertCircle, ArrowRight, Check, CreditCard, Eye, EyeOff, GraduationCap, LayoutGrid, Loader2 } from 'lucide-react';
import { checkPassword, passwordScore, SCORE_LABELS } from '../../../utils/passwordRules';

export const AuthShell = ({ title, subtitle, icon: Icon, children, footer }) => (
  <div className="min-h-screen bg-[#f4f6f9] lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
    <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#004fa2] p-12 text-white">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/[0.06]" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-[28rem] w-[28rem] rounded-full bg-white/[0.04]" aria-hidden="true" />
      <span className="relative flex h-14 items-center self-start overflow-hidden rounded-2xl bg-white px-3">
        {/* The logo file has wide empty margins above and below, so it is shown larger and cropped. */}
        <img src="/zyrateclogopng.webp" alt="Zyra Tech Hub" className="h-32 w-auto max-w-none" decoding="async" />
      </span>
      <div className="relative max-w-md">
        <h2 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em]">Run Zyra Tech Hub from one place.</h2>
        <p className="mt-4 text-white/70">The admin for Zyra staff: training, projects, payments and the website.</p>
        <ul className="mt-10 space-y-4 text-sm">
          {[
            [GraduationCap, 'Courses, applications and students'],
            [LayoutGrid, 'Project requests and the portfolio'],
            [CreditCard, 'Payments, receipts and refunds'],
          ].map(([I, t]) => (
            <li key={t} className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"><I size={16} aria-hidden="true" /></span>
              <span className="text-white/85">{t}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-xs text-white/50">© {new Date().getFullYear()} Zyra Tech Hub · Koforidua, Ghana</p>
    </aside>

    <main className="flex min-h-screen flex-col px-5 py-10 sm:px-10 lg:min-h-0 lg:justify-center">
      <span className="mb-8 flex h-14 items-center self-center overflow-hidden lg:hidden">
        <img src="/zyrateclogopng.webp" alt="Zyra Tech Hub" className="h-32 w-auto max-w-none" decoding="async" />
      </span>
      <div className="mx-auto w-full max-w-[420px]">
        {Icon && (
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#004fa2]/10 text-[#004fa2]"><Icon size={22} aria-hidden="true" /></span>
        )}
        <h1 className="mt-5 text-[30px] leading-tight font-semibold tracking-[-0.02em] text-gray-900">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px] text-gray-500">{subtitle}</p>}
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 text-center text-sm text-gray-500">{footer}</div>}
      </div>
    </main>
  </div>
);

const fieldClass = (error) => `w-full rounded-2xl border bg-white px-4 py-3.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition focus:ring-2 disabled:bg-gray-50 ${
  error ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-[#004fa2]/40 focus:ring-[#004fa2]/15'
}`;

export const AuthField = ({ id, label, error, hint, right, ...rest }) => (
  <div>
    <div className="flex items-baseline justify-between gap-3">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">{label}</label>
      {right}
    </div>
    <input
      id={id}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      className={`mt-1.5 ${fieldClass(error)}`}
      {...rest}
    />
    {error ? <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>
      : hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-400">{hint}</p>}
  </div>
);

/** Password input with a show/hide button that works with the keyboard. */
export const PasswordField = ({ id, label, error, hint, right, ...rest }) => {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-gray-700">{label}</label>
        {right}
      </div>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={shown ? 'text' : 'password'}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`${fieldClass(error)} pr-12`}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
          className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"
        >
          {shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {error ? <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>
        : hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-400">{hint}</p>}
    </div>
  );
};

/** Strength bar + the five rules, ticked as they're met. */
export const PasswordChecklist = ({ password, confirm }) => {
  const score = passwordScore(password);
  const rows = checkPassword(password);
  if (confirm !== undefined) rows.push({ id: 'match', label: 'Both passwords match', met: !!password && password === confirm });
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-gray-200">
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">Password strength</span>
        <span className={`font-medium ${score >= 3 ? 'text-emerald-600' : score === 2 ? 'text-amber-600' : 'text-gray-400'}`}>{SCORE_LABELS[score] || 'Not set'}</span>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-1.5 rounded-full ${i <= score ? (score >= 3 ? 'bg-emerald-500' : score === 2 ? 'bg-amber-400' : 'bg-red-400') : 'bg-gray-100'}`} />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        {rows.map((r) => (
          <li key={r.id} className={`flex items-center gap-2 ${r.met ? 'text-emerald-700' : 'text-gray-500'}`}>
            <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${r.met ? 'bg-emerald-500 text-white' : 'ring-1 ring-gray-300'}`}>
              {r.met && <Check size={10} strokeWidth={3} aria-hidden="true" />}
            </span>
            {r.label}<span className="sr-only">{r.met ? ' (done)' : ' (not yet)'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const AuthButton = ({ loading, loadingText, children, arrow = true, ...rest }) => (
  <button
    type="submit"
    {...rest}
    disabled={rest.disabled || loading}
    className="group flex w-full items-center justify-center gap-2 rounded-full bg-[#004fa2] px-6 py-3.5 text-[15px] font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 focus-visible:ring-offset-0 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
  >
    {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : null}
    {loading ? loadingText : children}
    {!loading && arrow && <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
  </button>
);

export const AuthAlert = ({ children, tone = 'error' }) => (
  <p role={tone === 'info' ? undefined : 'alert'} className={`flex gap-3 rounded-2xl p-4 text-sm ${tone === 'error' ? 'bg-red-50 text-red-700' : tone === 'warn' ? 'bg-amber-50 text-amber-800' : 'bg-[#004fa2]/[0.06] text-[#003f82]'}`}>
    <AlertCircle size={18} className="mt-px shrink-0" aria-hidden="true" />
    <span>{children}</span>
  </p>
);

export const TextButton = ({ children, ...rest }) => (
  <button type="button" {...rest} className="text-sm font-medium text-[#004fa2] hover:underline underline-offset-2 outline-none focus-visible:underline">
    {children}
  </button>
);
