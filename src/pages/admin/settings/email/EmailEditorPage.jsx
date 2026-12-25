/**
 * Edit one email (super admin, C-105). You write on the email itself; Preview shows the finished
 * version with sample details, built by the same code that sends it.
 * Layout references (Dribbble): "Mailbox - Email Builder Dashboard", "Liramail Email Editor".
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { Eye, Info, Monitor, PenLine, RotateCcw, Save, Send, Smartphone } from 'lucide-react';
import AdminLayout from '../../../../components/admin/layout/AdminLayout';
import { BackLink, Button, PageHeader, Pill, Tabs } from '../../../../components/admin/ui/AdminKit';
import { DataState, SkeletonDetail } from '../../../../components/states';
import EmailCanvas from '../../../../components/admin/email/EmailCanvas';
import EmailToolbar from '../../../../components/admin/email/EmailToolbar';
import WordingField from '../../../../components/admin/email/WordingField';
import emailWordingService from '../../../../services/emailWordingService';
import { EDITED } from '../../../../utils/emailWording';
import { addNotification, openConfirmDialog } from '../../../../store/slices/uiSlice';

const LIST = '/admin/settings/email/templates';
const fieldErrors = (err) => {
  const e = err?.response?.data?.error;
  return e?.details && typeof e.details === 'object' ? e.details : {};
};

const EmailEditorPage = () => {
  const { name } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState(null);
  const [content, setContent] = useState(null);
  const [version, setVersion] = useState(0); // remounts the fields after a load or reset
  const [loadError, setLoadError] = useState(null);
  const [errors, setErrors] = useState({});
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(null); // null | save | test | reset
  const [active, setActive] = useState({ editor: null, rich: false });
  const [view, setView] = useState('write');
  const [phone, setPhone] = useState(false);
  const [preview, setPreview] = useState({ html: '', subject: '', loading: false, error: '' });

  const show = useCallback((data) => {
    setEmail(data);
    setContent(data.content);
    setVersion((v) => v + 1);
    setActive({ editor: null, rich: false });
    setErrors({});
    setDirty(false);
  }, []);
  const load = useCallback(async () => {
    setLoadError(null);
    try { show(await emailWordingService.get(name)); } catch (err) { setLoadError(err); }
  }, [name, show]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); };
    // Any link inside the admin (menu, back) would drop the changes too, so ask first
    const ask = (e) => {
      const link = e.target.closest?.('a[href^="/"]');
      if (!link || link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      e.stopPropagation();
      dispatch(openConfirmDialog({
        title: 'Leave without saving?',
        message: 'Your changes to this email will be lost.',
        confirmText: 'Leave',
        isDangerous: true,
        onConfirm: () => { setDirty(false); navigate(link.getAttribute('href')); },
      }));
    };
    window.addEventListener('beforeunload', warn);
    document.addEventListener('click', ask, true);
    return () => { window.removeEventListener('beforeunload', warn); document.removeEventListener('click', ask, true); };
  }, [dirty, dispatch, navigate]);

  const change = (field, value) => {
    setContent((c) => ({ ...c, [field]: value }));
    setErrors((e) => ({ ...e, [field]: '' }));
    setDirty(true);
  };
  const focus = useCallback((editor, rich) => setActive({ editor, rich }), []);
  const tell = (type, message) => dispatch(addNotification({ type, message }));
  const failed = (err, fallback) => {
    const found = fieldErrors(err);
    setErrors(found);
    if (Object.keys(found).length) setView('write');
    tell('error', err?.userMessage || fallback);
  };

  const save = async () => {
    setBusy('save');
    try {
      const data = await emailWordingService.save(name, content);
      setEmail(data);
      setErrors({});
      setDirty(false);
      tell('success', 'Saved. The next email uses this wording.');
    } catch (err) { failed(err, "Couldn't save. Please try again."); } finally { setBusy(null); }
  };
  const test = async () => {
    setBusy('test');
    try {
      const { sentTo } = await emailWordingService.sendTest(name, content);
      tell('success', `Test sent to ${sentTo}`);
    } catch (err) { failed(err, "Couldn't send the test. Please try again."); } finally { setBusy(null); }
  };
  const reset = () => dispatch(openConfirmDialog({
    title: 'Go back to the original wording',
    message: 'Your changes to this email will be removed. This can\'t be undone.',
    confirmText: 'Use the original',
    isDangerous: true,
    onConfirm: async () => {
      setBusy('reset');
      try {
        show(await emailWordingService.reset(name));
        setView('write');
        tell('success', 'Original wording restored');
      } catch (err) { failed(err, "Couldn't restore it. Please try again."); } finally { setBusy(null); }
    },
  }));

  const switchView = async (next) => {
    setView(next);
    if (next !== 'preview') return;
    setPreview((p) => ({ ...p, loading: true, error: '' }));
    try {
      setPreview({ ...(await emailWordingService.preview(name, content)), loading: false, error: '' });
    } catch (err) {
      setErrors(fieldErrors(err));
      setPreview({ html: '', subject: '', loading: false, error: err?.userMessage || "Couldn't build the preview. Please try again." });
    }
  };

  const line = (field, label, hint) => (
    <div>
      <p className="text-sm font-medium text-gray-900">{label}</p>
      <div className={`mt-2 rounded-2xl border bg-white px-4 py-3 text-sm text-gray-900 ${errors[field] ? 'border-red-300' : 'border-gray-200'}`}>
        <WordingField key={`${field}-${version}`} value={content[field]} label={label} placeholders={email.placeholders} onChange={(v) => change(field, v)} onFocus={focus} />
      </div>
      <p className={`mt-1.5 text-xs ${errors[field] ? 'text-red-600' : 'text-gray-400'}`} role={errors[field] ? 'alert' : undefined}>{errors[field] || hint}</p>
    </div>
  );

  return (
    <AdminLayout>
      <PageHeader
        back={<BackLink to={LIST} label="Email templates" />}
        title={email?.label || 'Email'}
        subtitle={email?.description}
        eyebrow={email && (
          <>
            <span className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-600">{email.audience === 'team' ? 'Goes to your team' : 'Goes to the public'}</span>
            {email.edited && <Pill config={EDITED} />}
          </>
        )}
        actions={email && (
          <>
            {dirty && <span className="mr-1 text-sm text-amber-700">Not saved yet</span>}
            <Button icon={Send} loading={busy === 'test'} disabled={!!busy} onClick={test}>Send me a test</Button>
            <Button variant="primary" icon={Save} loading={busy === 'save'} disabled={!!busy || !dirty} onClick={save}>Save</Button>
          </>
        )}
      />

      <div className="max-w-[1480px] pb-10">
        <DataState loading={!email && !loadError} error={loadError} isEmpty={!email} onRetry={load} skeleton={<SkeletonDetail />}>
          {() => (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              <div className="min-w-0 space-y-4">
                <div className="sticky top-2 z-20 flex flex-wrap items-center gap-3">
                  <Tabs label="Write or preview" value={view} onChange={switchView} items={[{ value: 'write', label: <><PenLine size={14} aria-hidden="true" />Write</> }, { value: 'preview', label: <><Eye size={14} aria-hidden="true" />Preview</> }]} />
                  {view === 'write'
                    ? <div className="min-w-0 basis-full sm:flex-1 sm:basis-auto"><EmailToolbar editor={active.editor} rich={active.rich} placeholders={email.placeholders} /></div>
                    : <Tabs label="Screen size" value={phone ? 'phone' : 'computer'} onChange={(v) => setPhone(v === 'phone')} items={[{ value: 'computer', label: <><Monitor size={14} aria-hidden="true" />Computer</> }, { value: 'phone', label: <><Smartphone size={14} aria-hidden="true" />Phone</> }]} />}
                </div>

                <div className={view === 'write' ? '' : 'hidden'}>
                  <EmailCanvas key={version} email={email} content={content} errors={errors} onChange={change} onFocus={focus} />
                </div>
                {view === 'preview' && (
                  <div className="overflow-hidden rounded-3xl bg-[#eef2f7]">
                    {preview.error ? <p role="alert" className="p-10 text-center text-sm text-red-700">{preview.error}</p> : (
                      <>
                        <p className="border-b border-gray-200 bg-white px-5 py-3.5 text-sm text-gray-900"><span className="text-gray-400">Subject: </span>{preview.loading ? 'Building the preview…' : preview.subject}</p>
                        <iframe title="Email preview" sandbox="" srcDoc={preview.html} className={`mx-auto block h-[860px] w-full border-0 transition-[max-width] ${phone ? 'max-w-[390px]' : 'max-w-full'} ${preview.loading ? 'opacity-40' : ''}`} />
                      </>
                    )}
                  </div>
                )}
              </div>

              <aside className="space-y-5 xl:sticky xl:top-2 xl:self-start">
                <section className="space-y-5 rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                  <h2 className="font-medium text-gray-900">In the inbox</h2>
                  {line('subject', 'Subject', 'Short subjects are easier to read on a phone.')}
                  {line('preheader', 'Inbox preview', 'The grey line after the subject.')}
                </section>
                <section className="flex gap-3 rounded-3xl bg-[#004fa2]/[0.06] p-5 text-sm text-[#003f82]">
                  <Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <p>Click any text in the email to change it. The blue labels are filled in for each person. Parts with a lock are filled in automatically.</p>
                </section>
                {email.edited && <Button variant="danger" icon={RotateCcw} loading={busy === 'reset'} disabled={!!busy} onClick={reset} className="w-full">Use the original wording</Button>}
              </aside>
            </div>
          )}
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default EmailEditorPage;
