/**
 * Write a newsletter (admin) - C-146: its own page. Pick a template, write with the real email beside it, send a test to
 * yourself, then check and send. What is written is kept in this browser until it is sent.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ArrowLeft, FilePlus2, MailCheck, Send, Users } from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import NewsletterEditor, { EmailPreview } from '../../../components/admin/newsletter/NewsletterEditor';
import { useAuth } from '../../../hooks/useAuth';
import newsletterService from '../../../services/newsletterService';
import { getAllEmailTemplates } from '../../../services/emailService';
import { BackLink, Button, PageHeader } from '../../../components/admin/ui/AdminKit';
import { textToEmailHtml, textToPlain } from '../../../utils/newsletterView';
import { STARTERS, partsLeft } from '../../../utils/newsletterStarters';

const EMPTY = { subject: '', body: '' };
const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`;

const TemplateCard = ({ title, about, on, onClick }) => (
  <button
    type="button"
    aria-pressed={on}
    onClick={onClick}
    className={`w-56 shrink-0 rounded-3xl bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 ${on ? 'ring-2 ring-[#004fa2]' : 'ring-1 ring-gray-200'}`}
  >
    <span className="block truncate text-sm font-medium text-gray-900">{title}</span>
    <span className="mt-1 block truncate text-xs text-gray-500">{about}</span>
  </button>
);

const NewsletterWritePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state, pathname } = useLocation();
  const { user } = useAuth();
  const draftKey = `newsletter_draft:${user?.id || ''}`;
  const readDraft = () => { try { return JSON.parse(localStorage.getItem(draftKey)) || null; } catch { return null; } };

  const [text, setText] = useState(() => state?.compose || readDraft() || EMPTY);
  const [restored, setRestored] = useState(() => !state?.compose && !!readDraft());
  // A template was chosen elsewhere while another newsletter was unfinished: it can still be brought back
  const [previous, setPrevious] = useState(() => (state?.compose ? readDraft() : null));
  const [picked, setPicked] = useState('');
  const [applied, setApplied] = useState(EMPTY); // what the template put in, to know if anything was written since
  const [mine, setMine] = useState([]);
  const [mineFailed, setMineFailed] = useState(false);
  const [recipients, setRecipients] = useState(null);
  const [countFailed, setCountFailed] = useState(false);
  const [errors, setErrors] = useState({});
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(null); // null | 'test' | 'send'
  const [sendError, setSendError] = useState('');
  const say = (type, message) => dispatch(addNotification({ type, message }));

  const count = useCallback(() => {
    setCountFailed(false);
    newsletterService.countSubscribed().then(setRecipients).catch(() => setCountFailed(true));
  }, []);
  const loadMine = useCallback(() => {
    setMineFailed(false);
    getAllEmailTemplates({ category: 'marketing' })
      .then((list) => setMine((Array.isArray(list) ? list : []).filter((t) => t.isActive !== false)))
      .catch(() => setMineFailed(true));
  }, []);
  useEffect(() => { count(); loadMine(); }, [count, loadMine]);
  // Refreshing the page must bring back what was written, not the template again
  useEffect(() => { if (state?.compose) navigate(pathname, { replace: true, state: null }); }, [state, pathname, navigate]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (text.subject.trim() || text.body.trim()) localStorage.setItem(draftKey, JSON.stringify({ subject: text.subject, body: text.body }));
        else localStorage.removeItem(draftKey);
      } catch { /* private window: nothing is kept */ }
    }, 500);
    return () => clearTimeout(t);
  }, [text, draftKey]);

  const write = (patch) => { setText((t) => ({ ...t, ...patch })); setErrors({}); };
  const use = (id, next) => {
    const apply = () => { setPicked(id); setText(next); setApplied(next); setErrors({}); setRestored(false); };
    const written = (text.subject.trim() || text.body.trim()) && (text.subject !== applied.subject || text.body !== applied.body);
    if (!written) { apply(); return; }
    dispatch(openConfirmDialog({ title: 'Replace what you wrote?', message: 'The template replaces the subject and message you have now.', confirmText: 'Replace', isDangerous: true, onConfirm: apply }));
  };

  const problems = () => {
    const e = {};
    if (!text.subject.trim()) e.subject = 'Add a subject line';
    if (!text.body.trim()) e.body = 'Write the message';
    const inSubject = partsLeft(text.subject);
    const inBody = partsLeft(text.body);
    if (inSubject.length) e.subject = `Fill in ${inSubject.join(', ')}`;
    if (inBody.length) e.body = `Fill in or remove: ${inBody.join(', ')}`;
    return e;
  };
  const check = () => {
    const e = problems();
    setErrors(e);
    if (Object.keys(e).length) document.getElementById(e.subject ? 'nl-subject' : 'nl-body')?.focus();
    else { setSendError(''); setChecking(true); window.scrollTo?.(0, 0); }
  };
  const parts = () => [text.subject.trim(), textToEmailHtml(text.body), textToPlain(text.body)];

  const test = async () => {
    if (!text.subject.trim() || !text.body.trim()) { setErrors(problems()); return; }
    setBusy('test');
    try {
      const { to } = await newsletterService.sendTest(...parts());
      say('success', `Test sent to ${to}`);
    } catch (err) { say('error', err.userMessage || "The test email couldn't be sent. Please try again."); } finally { setBusy(null); }
  };
  const send = async () => {
    setBusy('send');
    setSendError('');
    try {
      const res = await newsletterService.sendNewsletter(...parts());
      try { localStorage.removeItem(draftKey); } catch { /* nothing was kept */ }
      say('success', `Sending to ${people(res?.totalRecipients ?? recipients)}. It can take a few minutes.`);
      navigate('/admin/newsletter', { state: { tab: 'sent' } });
    } catch (err) {
      setSendError(err.response ? (err.userMessage || "Couldn't send the newsletter.") : 'No answer came back, so it may have started. Look at Sent newsletters before you send it again.');
      setBusy(null);
    }
  };

  const who = countFailed
    ? <>Couldn&apos;t count the subscribers. <button type="button" onClick={count} className="font-medium text-[#004fa2] underline underline-offset-2">Try again</button></>
    : recipients === null ? 'Counting the subscribers…'
      : recipients === 0 ? 'Nobody is subscribed yet, so there is no one to send it to.'
        : `Goes to ${people(recipients)}. Each email has an unsubscribe link.`;

  if (checking) {
    return (
      <AdminLayout>
        <PageHeader back={<Button icon={ArrowLeft} disabled={!!busy} onClick={() => setChecking(false)}>Back to writing</Button>} title="Ready to send?" subtitle="Read it once more. After it starts, it can't be stopped or taken back." />
        <div className="grid max-w-[1200px] items-start gap-5 pb-8 lg:grid-cols-5">
          <div className="lg:col-span-3"><EmailPreview subject={text.subject} body={text.body} /></div>
          <section className="space-y-4 rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)] lg:col-span-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#004fa2]/10 text-[#004fa2]"><Users size={20} aria-hidden="true" /></span>
            <p className="text-gray-700">{who}</p>
            {sendError && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{sendError}</p>}
            <Button variant="primary" icon={Send} className="w-full" loading={busy === 'send'} disabled={!!busy || !recipients} onClick={send}>{recipients ? `Send to ${people(recipients)}` : 'Send'}</Button>
            <Button icon={MailCheck} className="w-full" loading={busy === 'test'} disabled={!!busy} onClick={test}>Send a test to me</Button>
          </section>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader
        back={<BackLink to="/admin/newsletter" label="Newsletter" />}
        title="Write a newsletter"
        subtitle={who}
        actions={(
          <>
            <Button icon={MailCheck} loading={busy === 'test'} disabled={!!busy} onClick={test}>Send a test to me</Button>
            <Button variant="primary" icon={Send} disabled={!!busy || !recipients} onClick={check}>Check and send</Button>
          </>
        )}
      />
      <div className="max-w-[1480px] space-y-5 pb-8">
        {previous && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#004fa2]/5 px-5 py-4 text-sm text-gray-800">
            <span>You had an unfinished newsletter{previous.subject ? `: "${previous.subject}"` : ''}.</span>
            <button type="button" className="font-medium text-[#004fa2] underline underline-offset-2" onClick={() => { setText(previous); setPicked(''); setApplied(EMPTY); setPrevious(null); }}>Open that one instead</button>
          </div>
        )}
        {restored && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#004fa2]/5 px-5 py-4 text-sm text-gray-800">
            <span>This is the newsletter you had not finished.</span>
            <button type="button" className="font-medium text-[#004fa2] underline underline-offset-2" onClick={() => { setText(EMPTY); setPicked(''); setApplied(EMPTY); setRestored(false); }}>Start a new one</button>
          </div>
        )}
        <section aria-labelledby="nl-templates">
          <h2 id="nl-templates" className="text-lg font-medium text-gray-900">Start from a template</h2>
          <div className="-mx-1 mt-3 flex gap-3 overflow-x-auto px-1 pb-3 pt-1">
            <TemplateCard title="Blank" about="Start with an empty page" on={picked === 'blank'} onClick={() => use('blank', EMPTY)} />
            {mine.map((t) => <TemplateCard key={t.id} title={t.description || t.subject} about="Made by your team" on={picked === t.id} onClick={() => use(t.id, { subject: t.subject || '', body: t.textBody || '' })} />)}
            {STARTERS.map((t) => <TemplateCard key={t.id} title={t.title} about={t.about} on={picked === t.id} onClick={() => use(t.id, { subject: t.subject, body: t.body })} />)}
          </div>
          {mineFailed && <p role="alert" className="text-sm text-red-700">Couldn&apos;t load your team&apos;s templates. <button type="button" onClick={loadMine} className="font-medium underline underline-offset-2">Try again</button></p>}
        </section>
        <NewsletterEditor subject={text.subject} body={text.body} errors={errors} onSubject={(subject) => write({ subject })} onBody={(body) => write({ body })} />
        <Button icon={FilePlus2} disabled={!text.body.trim()} onClick={() => navigate('/admin/newsletter/templates/new', { state: { template: { subject: text.subject, body: text.body } } })}>Save this as a template</Button>
      </div>
    </AdminLayout>
  );
};

export default NewsletterWritePage;
