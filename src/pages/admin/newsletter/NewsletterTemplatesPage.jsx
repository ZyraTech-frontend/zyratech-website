/**
 * Newsletter email templates (admin) - C-082.
 * Real templates from the API (`/admin/email-templates`, category "marketing") replace the old page,
 * which had no templates, a "Coming soon" card and notes for developers. The API checks the
 * `settings` OR `content` permission on these routes (C-083 (1): newsletter is a `content`/Media
 * responsibility, so Media admins can manage these templates too, not only Software/`settings`).
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Eye, FileText, Lock, Pencil, Plus, Power, Send, Trash2 } from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import {
  createEmailTemplate, deleteEmailTemplate, getAllEmailTemplates, toggleEmailTemplate, updateEmailTemplate,
} from '../../../services/emailService';
import { DataState, SkeletonCards } from '../../../components/states';
import { ActionsMenu, Button, Dialog, PageHeader, Pill, SearchInput, Toolbar } from '../../../components/admin/ui/AdminKit';
import { templateNameFor, textToEmailHtml } from '../../../utils/newsletterView';

const ON = { label: 'In use', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' };
const OFF = { label: 'Turned off', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };
const dateText = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const titleOf = (t) => t.description || t.subject || 'Untitled template';
const errText = (err, fallback) => err?.response?.data?.error?.message || err?.response?.data?.message || fallback;

const TemplateEditor = ({ open, template, onClose, onSaved }) => {
  const [form, setForm] = useState({ title: '', subject: '', body: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm({ title: template?.description || '', subject: template?.subject || '', body: template?.textBody || '' });
    setErrors({});
    setSaveError('');
  }, [open, template]);

  const html = useMemo(() => textToEmailHtml(form.body), [form.body]);
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: '' })); };

  const save = async () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Give it a name your team will recognise';
    if (!form.subject.trim()) e.subject = 'Add a subject line';
    if (!form.body.trim()) e.body = 'Write the message';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    setSaveError('');
    const data = { description: form.title.trim(), subject: form.subject.trim(), textBody: form.body.trim(), htmlBody: html, category: 'marketing' };
    try {
      if (template?.id) await updateEmailTemplate(template.id, data);
      else await createEmailTemplate({ ...data, name: templateNameFor(form.title) });
      onSaved(template?.id ? 'Template saved' : 'Template created');
      onClose();
    } catch (err) {
      setSaveError(errText(err, "Couldn't save the template. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const field = 'mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20';
  return (
    <Dialog open={open} onClose={busy ? () => {} : onClose} labelledBy="tpl-title" size="lg">
      <div className="p-6 sm:p-7">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Email template</p>
        <h2 id="tpl-title" className="mt-1 pr-10 text-2xl font-medium text-gray-900">{template?.id ? 'Edit template' : 'New template'}</h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label htmlFor="tpl-name" className="text-sm font-medium text-gray-900">Template name</label>
              <input id="tpl-name" value={form.title} onChange={set('title')} maxLength={80} className={field} placeholder="For example: Monthly update" aria-invalid={!!errors.title} />
              {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
            </div>
            <div>
              <label htmlFor="tpl-subject" className="text-sm font-medium text-gray-900">Subject line</label>
              <input id="tpl-subject" value={form.subject} onChange={set('subject')} maxLength={150} className={field} aria-invalid={!!errors.subject} />
              {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
            </div>
            <div>
              <label htmlFor="tpl-body" className="text-sm font-medium text-gray-900">Message</label>
              <textarea id="tpl-body" rows={11} value={form.body} onChange={set('body')} className={`${field} leading-relaxed`} aria-describedby="tpl-hint" aria-invalid={!!errors.body} />
              <p id="tpl-hint" className="mt-1 text-xs text-gray-500">Empty line = new paragraph. <code className="rounded bg-gray-100 px-1">## </code> heading, <code className="rounded bg-gray-100 px-1">- </code> list.</p>
              {errors.body && <p className="mt-1 text-xs text-red-600">{errors.body}</p>}
            </div>
          </div>
          <div>
            <p className="flex items-center gap-1.5 text-sm font-medium text-gray-900"><Eye size={15} aria-hidden="true" />Preview</p>
            <div className="mt-2 overflow-hidden rounded-2xl ring-1 ring-gray-200">
              <div className="border-b border-gray-100 bg-gray-50 px-4 py-3 text-xs text-gray-500"><span className="font-medium text-gray-700">Subject:</span> {form.subject || '—'}</div>
              <div className="max-h-[360px] overflow-y-auto bg-white px-5 py-5 text-sm text-gray-700 [&_ul]:list-disc">
                {form.body.trim() ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <p className="text-gray-400">Your message shows here as you type.</p>}
              </div>
            </div>
          </div>
        </div>
        {saveError && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{saveError}</p>}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-5 sm:flex-row sm:justify-end">
        <Button onClick={onClose} disabled={busy}>Cancel</Button>
        <Button variant="primary" loading={busy} disabled={busy} onClick={save}>{template?.id ? 'Save template' : 'Create template'}</Button>
      </div>
    </Dialog>
  );
};

const NewsletterTemplatesPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userPermissions, userRole } = useAuth();
  const canManage = userRole === 'super_admin' || ['settings', 'content'].some((key) => (userPermissions || []).includes(key));

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [denied, setDenied] = useState(false);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null | {} | template

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDenied(false);
    try {
      const rows = await getAllEmailTemplates({ category: 'marketing' });
      setList((Array.isArray(rows) ? rows : []).filter((t) => t.category === 'marketing' || !t.category));
    } catch (err) {
      if (err?.response?.status === 403) setDenied(true);
      else setError(err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list
      .filter((t) => !q || [titleOf(t), t.subject, t.textBody].some((v) => String(v || '').toLowerCase().includes(q)))
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  }, [list, search]);

  const notify = (message, type = 'success') => dispatch(addNotification({ type, message }));
  const startWith = (t) => navigate('/admin/newsletter', { state: { compose: { subject: t.subject || '', body: t.textBody || '' } } });

  const toggle = async (t) => {
    try {
      await toggleEmailTemplate(t.id);
      setList((prev) => prev.map((x) => (x.id === t.id ? { ...x, isActive: !x.isActive } : x)));
      notify(t.isActive ? 'Template turned off' : 'Template turned on');
    } catch (err) { notify(errText(err, "Couldn't change the template"), 'error'); }
  };

  const remove = (t) => dispatch(openConfirmDialog({
    title: 'Delete template',
    message: `Delete "${titleOf(t)}"? Newsletters already sent are not affected.`,
    confirmText: 'Delete',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await deleteEmailTemplate(t.id);
        setList((prev) => prev.filter((x) => x.id !== t.id));
        notify('Template deleted');
      } catch (err) { notify(errText(err, "Couldn't delete the template"), 'error'); }
    },
  }));

  const menu = (t) => [
    { label: 'Use in a newsletter', icon: Send, onClick: () => startWith(t) },
    canManage && { label: 'Edit', icon: Pencil, onClick: () => setEditing(t) },
    canManage && { label: t.isActive === false ? 'Turn on' : 'Turn off', icon: Power, onClick: () => toggle(t) },
    canManage && !t.isSystem && { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(t) },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Email templates"
        subtitle="Starting points for newsletters, so each one doesn't begin from a blank page."
        actions={<Button variant="primary" icon={Plus} disabled={!canManage} title={!canManage ? 'You need the Settings or Content permission' : undefined} onClick={() => setEditing({})}>New template</Button>}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {denied ? (
          <div className="rounded-3xl bg-white px-6 py-14 text-center">
            <Lock className="mx-auto text-gray-300" size={34} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">Templates need the Settings or Content permission</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">You can still write newsletters from Subscribers. Ask a super admin if you need templates.</p>
            <Button className="mt-5" icon={Send} onClick={() => navigate('/admin/newsletter')}>Go to Subscribers</Button>
          </div>
        ) : (
          <>
            {list.length > 3 && (
              <Toolbar>
                <SearchInput value={search} onChange={setSearch} placeholder="Search templates…" label="Search templates" />
              </Toolbar>
            )}
            <DataState
              loading={loading}
              error={error}
              isEmpty={rows.length === 0}
              onRetry={load}
              skeleton={<SkeletonCards count={3} columns="sm:grid-cols-2 xl:grid-cols-3" />}
              empty={list.length
                ? { message: 'No templates match your search.', actionLabel: 'Clear search', onAction: () => setSearch('') }
                : { message: 'No templates yet. Save one you send often, like a monthly update.', actionLabel: canManage ? 'Create a template' : undefined, onAction: canManage ? () => setEditing({}) : undefined }}
            >
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {rows.map((t) => (
                  <article key={t.id} className="flex flex-col rounded-3xl bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)]">
                    <div className="relative h-44 overflow-hidden rounded-2xl bg-gray-50 p-4 ring-1 ring-inset ring-gray-100">
                      <div className="h-full overflow-hidden rounded-xl bg-white p-4 text-[11px] leading-relaxed text-gray-600 shadow-sm [&_h2]:!text-sm [&_h2]:!mt-0 [&_p]:!mb-2 [&_ul]:list-disc">
                        <p className="mb-2 truncate text-xs font-semibold text-gray-900">{t.subject}</p>
                        <div dangerouslySetInnerHTML={{ __html: textToEmailHtml(t.textBody) }} />
                      </div>
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-gray-50 to-transparent" aria-hidden="true" />
                    </div>
                    <div className="flex flex-1 flex-col px-3 pb-2 pt-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="truncate text-[16px] font-medium text-gray-900">{titleOf(t)}</h2>
                          <p className="mt-0.5 truncate text-sm text-gray-500">{t.subject}</p>
                        </div>
                        <div className="-mr-1 -mt-1"><ActionsMenu items={menu(t)} label={`Actions for ${titleOf(t)}`} /></div>
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                        <Pill config={t.isActive === false ? OFF : ON} />
                        <span className="text-xs text-gray-400">Updated {dateText(t.updatedAt || t.createdAt)}</span>
                      </div>
                      <Button className="mt-4 w-full" icon={FileText} onClick={() => startWith(t)} disabled={t.isActive === false}>Use in a newsletter</Button>
                    </div>
                  </article>
                ))}
              </div>
            </DataState>
          </>
        )}
      </div>

      <TemplateEditor
        open={!!editing}
        template={editing}
        onClose={() => setEditing(null)}
        onSaved={(msg) => { notify(msg); load(); }}
      />
    </AdminLayout>
  );
};

export default NewsletterTemplatesPage;
