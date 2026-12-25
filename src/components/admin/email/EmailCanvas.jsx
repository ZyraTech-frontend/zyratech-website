/**
 * The email as the reader sees it, with the wording editable in place. The logo, colours, facts
 * panel and footer are filled in by the system, so they are shown but cannot be typed over.
 */
import React from 'react';
import { Lock } from 'lucide-react';
import WordingField from './WordingField';
import './email-editor.css';

const Locked = ({ children, className = '' }) => (
  <div className={`relative ${className}`} title="Filled in automatically">
    {children}
    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-gray-400 ring-1 ring-gray-200"><Lock size={11} aria-hidden="true" /></span>
    <span className="sr-only">Filled in automatically</span>
  </div>
);

const EmailCanvas = ({ email, content, errors, onChange, onFocus }) => {
  const { brand, locked, placeholders } = email;
  const field = (name, label, extra) => (
    <WordingField value={content[name]} label={label} placeholders={placeholders} invalid={!!errors[name]} onChange={(v) => onChange(name, v)} onFocus={onFocus} {...extra} />
  );
  const problem = (name) => errors[name] && <p role="alert" className="mt-3 text-sm text-red-600">{errors[name]}</p>;
  const details = locked.details.filter((d) => String(d.value || '').trim());

  return (
    <div className="rounded-3xl bg-[#eef2f7] px-3 py-6 sm:px-6 sm:py-8" style={{ '--email-brand': brand.primaryColor }}>
      <div className="mx-auto max-w-[600px] overflow-hidden rounded-xl bg-white text-[15px] leading-6 text-[#344054] shadow-sm">
        <div className="h-[5px]" style={{ background: brand.primaryColor }} />
        <div className="border-b border-gray-100 px-6 pb-5 pt-6 sm:px-10">
          <img src={brand.logoUrl} alt={brand.companyName} width="110" height="48" className="h-12 w-[110px] object-contain" />
        </div>
        <div className="px-6 pb-7 pt-8 sm:px-10">
          {locked.eyebrow && <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.08em]" style={{ color: locked.danger ? '#d92d20' : brand.primaryColor }}>{locked.eyebrow}</p>}
          {field('heading', 'Heading', { className: 'text-2xl leading-8 font-bold text-[#101828]' })}
          {problem('heading')}
          <div className="mt-[18px]">{field('bodyHtml', 'Message', { rich: true })}{problem('bodyHtml')}</div>

          {details.length > 0 && (
            <Locked className="mt-5">
              <dl className="rounded-lg border border-[#e3e9f2] bg-[#f5f8fc]">
                {details.map((d, i) => (
                  <div key={d.label} className={`grid grid-cols-[38%_1fr] gap-2 px-4 py-2.5 text-sm ${i ? 'border-t border-[#e3e9f2]' : ''}`}>
                    <dt className="text-[13px] text-[#5b6577]">{d.label}</dt><dd className="break-words font-semibold text-[#101828]">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </Locked>
          )}
          {locked.quote?.text && (
            <Locked className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.06em] text-[#5b6577]">{locked.quote.label}</p>
              <p className="whitespace-pre-line rounded-lg border border-[#e3e9f2] px-4 py-3.5">{locked.quote.text}</p>
            </Locked>
          )}
          {locked.hasButton && (
            <div className="mt-5">
              <div className="email-button inline-block min-w-[90px] rounded-lg px-[26px] py-[13px] font-semibold leading-5 text-white" style={{ background: brand.primaryColor }}>{field('buttonLabel', 'Button')}</div>
              {problem('buttonLabel')}
            </div>
          )}
          <div className="mt-6">{field('closingHtml', 'Closing', { rich: true })}{problem('closingHtml')}</div>
        </div>
        <div className="bg-black px-6 py-7 text-center text-xs text-[#d1d5db]">
          <p className="text-[15px] font-bold text-white">{brand.companyName}</p>
          <p className="mt-1 text-[#9ca3af]">{brand.tagline}</p>
          <p className="mt-4 text-[13px] font-semibold text-white">{brand.socials.map((s) => s.label).join('  ·  ')}</p>
          <p className="mt-4">{brand.address}</p>
          <p className="mt-1.5">{[brand.phone, brand.email, brand.websiteUrl.replace(/^https?:\/\//, '')].join('  ·  ')}</p>
          {locked.footerNote && <p className="mt-4 border-t border-gray-800 pt-4 text-[11px] text-[#9ca3af]">{locked.footerNote}</p>}
        </div>
      </div>
    </div>
  );
};

export default EmailCanvas;
