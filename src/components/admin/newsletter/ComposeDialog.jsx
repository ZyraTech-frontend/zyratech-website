/**
 * Write and send a newsletter (C-082). Two steps: write (with a live email preview) → confirm → send.
 * The API sends to everyone subscribed, in the background.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Eye, Mail, Send, Users } from 'lucide-react';
import { Button, Dialog } from '../ui/AdminKit';
import newsletterService from '../../../services/newsletterService';
import { textToEmailHtml, textToPlain } from '../../../utils/newsletterView';

const ComposeDialog = ({ open, onClose, recipients, templates = [], initial, onSent }) => {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [step, setStep] = useState('write'); // write | confirm
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!open) return;
    setSubject(initial?.subject || '');
    setBody(initial?.body || '');
    setStep('write');
    setErrors({});
    setSaveError('');
  }, [open, initial]);

  const html = useMemo(() => textToEmailHtml(body), [body]);

  const next = () => {
    const e = {};
    if (!subject.trim()) e.subject = 'Add a subject line';
    if (!body.trim()) e.body = 'Write the message';
    setErrors(e);
    if (!Object.keys(e).length) setStep('confirm');
  };

  const send = async () => {
    setBusy(true);
    setSaveError('');
    try {
      const res = await newsletterService.sendNewsletter(subject.trim(), html, textToPlain(body));
      onSent?.(res);
      onClose();
    } catch (err) {
      setSaveError(err?.response?.data?.error?.message || err?.response?.data?.message || "Couldn't send the newsletter. Nothing was sent.");
    } finally {
      setBusy(false);
    }
  };

  const applyTemplate = (id) => {
    const t = templates.find((x) => x.id === id);
    if (!t) return;
    setSubject(t.subject || '');
    setBody(t.textBody || '');
  };

  return (
    <Dialog open={open} onClose={busy ? () => {} : onClose} labelledBy="compose-title" size="lg">
      <div className="p-6 sm:p-7">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Newsletter</p>
        <h2 id="compose-title" className="mt-1 pr-10 text-2xl font-medium text-gray-900">{step === 'write' ? 'Write a newsletter' : 'Ready to send?'}</h2>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500"><Users size={15} aria-hidden="true" />Goes to {recipients} subscribed {recipients === 1 ? 'person' : 'people'}. Each email has an unsubscribe link.</p>

        {step === 'write' ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              {templates.length > 0 && (
                <div>
                  <label htmlFor="compose-template" className="text-sm font-medium text-gray-900">Start from a template</label>
                  <select id="compose-template" defaultValue="" onChange={(e) => applyTemplate(e.target.value)} className="mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20">
                    <option value="">Blank newsletter</option>
                    {templates.map((t) => <option key={t.id} value={t.id}>{t.description || t.subject}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label htmlFor="compose-subject" className="text-sm font-medium text-gray-900">Subject line</label>
                <input
                  id="compose-subject"
                  value={subject}
                  maxLength={150}
                  onChange={(e) => { setSubject(e.target.value); setErrors((x) => ({ ...x, subject: '' })); }}
                  aria-invalid={!!errors.subject}
                  className="mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20"
                  placeholder="What is this newsletter about?"
                />
                {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
              </div>
              <div>
                <label htmlFor="compose-body" className="text-sm font-medium text-gray-900">Message</label>
                <textarea
                  id="compose-body"
                  rows={12}
                  value={body}
                  onChange={(e) => { setBody(e.target.value); setErrors((x) => ({ ...x, body: '' })); }}
                  aria-invalid={!!errors.body}
                  aria-describedby="compose-hint"
                  className="mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm leading-relaxed outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20"
                />
                <p id="compose-hint" className="mt-1 text-xs text-gray-500">Empty line = new paragraph. Start a line with <code className="rounded bg-gray-100 px-1">## </code> for a heading or <code className="rounded bg-gray-100 px-1">- </code> for a list.</p>
                {errors.body && <p className="mt-1 text-xs text-red-600">{errors.body}</p>}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-sm font-medium text-gray-900"><Eye size={15} aria-hidden="true" />Preview</p>
              <div className="mt-2 overflow-hidden rounded-2xl ring-1 ring-gray-200">
                <div className="border-b border-gray-100 bg-gray-50 px-4 py-3 text-xs text-gray-500">
                  <p className="truncate"><span className="font-medium text-gray-700">Subject:</span> {subject || '—'}</p>
                </div>
                <div className="max-h-[360px] overflow-y-auto bg-white px-5 py-5 text-sm text-gray-700 [&_ul]:list-disc">
                  {body.trim()
                    ? <div dangerouslySetInnerHTML={{ __html: html }} />
                    : <p className="text-gray-400">Your message shows here as you type.</p>}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-3xl bg-gray-50 p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#004fa2]/10 text-[#004fa2]"><Mail size={18} aria-hidden="true" /></span>
              <div className="min-w-0">
                <p className="font-medium text-gray-900">{subject}</p>
                <p className="mt-1 text-sm text-gray-500">To {recipients} subscribed {recipients === 1 ? 'person' : 'people'}. Once it starts, it can't be stopped or taken back.</p>
              </div>
            </div>
          </div>
        )}

        {saveError && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{saveError}</p>}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-5 sm:flex-row sm:justify-end">
        {step === 'write' ? (
          <>
            <Button key="cancel" onClick={onClose}>Cancel</Button>
            <Button key="next" variant="primary" onClick={next} disabled={!recipients}>Review and send</Button>
          </>
        ) : (
          <>
            <Button key="back" icon={ArrowLeft} onClick={() => setStep('write')} disabled={busy}>Back to editing</Button>
            <Button key="send" variant="primary" icon={Send} loading={busy} disabled={busy} onClick={send}>Send to {recipients} {recipients === 1 ? 'person' : 'people'}</Button>
          </>
        )}
      </div>
    </Dialog>
  );
};

export default ComposeDialog;
