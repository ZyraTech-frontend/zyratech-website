/**
 * Subject, message and a live picture of the real email - used to write a newsletter and a template (C-146).
 * Layout after "Liramail Email Editor" (Dribbble), in the dashboard style.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Heading2, List } from 'lucide-react';
import newsletterService from '../../../services/newsletterService';
import { textToEmailHtml } from '../../../utils/newsletterView';

const FIELD = 'mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20';
const CARD = 'rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const EmailPreview = ({ subject, body }) => {
  const [layout, setLayout] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let here = true;
    newsletterService.getLayout().then((l) => { if (here) setLayout(l); }).catch(() => { if (here) setFailed(true); });
    return () => { here = false; };
  }, []);

  const page = useMemo(() => {
    const message = body.trim() ? textToEmailHtml(body) : '<p style="color:#667085">Your message shows here as you type.</p>';
    if (layout?.html) {
      return layout.html.replaceAll(layout.subjectMarker, () => esc(subject || 'Your subject line')).replaceAll(layout.bodyMarker, () => message);
    }
    return `<body style="font-family:sans-serif;font-size:15px;line-height:24px;color:#344054;padding:16px"><h1 style="font-size:24px">${esc(subject)}</h1>${message}</body>`;
  }, [layout, subject, body]);

  return (
    <section className={CARD}>
      <h2 className="text-lg font-medium text-gray-900">Preview</h2>
      <p className="mt-1 truncate text-sm text-gray-500">Subject: <span className="text-gray-900">{subject || '—'}</span></p>
      {failed && <p role="status" className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-800">Couldn&apos;t load the logo and footer, so only the words show here. The email itself has them.</p>}
      {/* sandbox: nothing in the message can run or open links from the admin */}
      <iframe title="Preview of the email" sandbox="" srcDoc={page} className="mt-4 h-[620px] w-full rounded-2xl border border-gray-200 bg-[#eef2f7]" />
    </section>
  );
};

const NewsletterEditor = ({ subject, body, onSubject, onBody, errors = {}, children }) => {
  const box = useRef(null);

  /** Puts "## " or "- " at the start of the line the cursor is on. */
  const mark = (prefix) => {
    const el = box.current;
    const at = el.selectionStart;
    const start = body.lastIndexOf('\n', at - 1) + 1;
    onBody(`${body.slice(0, start)}${prefix}${body.slice(start)}`);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(at + prefix.length, at + prefix.length); });
  };
  const tool = 'inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-xs text-gray-700 outline-none hover:border-[#004fa2]/30 hover:text-[#004fa2] focus-visible:ring-2 focus-visible:ring-[#004fa2]/30';

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className={`${CARD} space-y-5`}>
        {children}
        <div>
          <label htmlFor="nl-subject" className="text-sm font-medium text-gray-900">Subject line</label>
          <input id="nl-subject" value={subject} maxLength={150} onChange={(e) => onSubject(e.target.value)} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? 'nl-subject-error' : undefined} className={FIELD} />
          {errors.subject && <p id="nl-subject-error" className="mt-1 text-xs text-red-600">{errors.subject}</p>}
        </div>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="nl-body" className="text-sm font-medium text-gray-900">Message</label>
            <span className="flex gap-2">
              <button type="button" className={tool} onClick={() => mark('## ')}><Heading2 size={14} aria-hidden="true" />Heading</button>
              <button type="button" className={tool} onClick={() => mark('- ')}><List size={14} aria-hidden="true" />List item</button>
            </span>
          </div>
          <textarea id="nl-body" ref={box} rows={18} value={body} onChange={(e) => onBody(e.target.value)} aria-invalid={!!errors.body} aria-describedby={errors.body ? 'nl-body-error nl-hint' : 'nl-hint'} className={`${FIELD} resize-y leading-relaxed`} />
          <p id="nl-hint" className="mt-1 text-xs text-gray-500">Leave an empty line between paragraphs, headings and lists.</p>
          {errors.body && <p id="nl-body-error" role="alert" className="mt-1 text-xs text-red-600">{errors.body}</p>}
        </div>
      </section>
      <EmailPreview subject={subject} body={body} />
    </div>
  );
};

export default NewsletterEditor;
