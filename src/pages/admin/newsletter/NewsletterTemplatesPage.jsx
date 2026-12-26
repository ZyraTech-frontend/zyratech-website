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
import { FileText, Lock, Pencil, Plus, Power, Send, Trash2 } from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import {
  deleteEmailTemplate, getAllEmailTemplates, toggleEmailTemplate,
} from '../../../services/emailService';
import { DataState, SkeletonCards } from '../../../components/states';
import { ActionsMenu, Button, PageHeader, Pill, SearchInput, Toolbar } from '../../../components/admin/ui/AdminKit';
import { STARTERS } from '../../../utils/newsletterStarters';
import { textToEmailHtml } from '../../../utils/newsletterView';

const ON = { label: 'In use', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' };
const OFF = { label: 'Turned off', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' };
const dateText = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const titleOf = (t) => t.description || t.subject || 'Untitled template';
const errText = (err, fallback) => err?.response?.data?.error?.message || err?.response?.data?.message || fallback;

const TemplatePicture = ({ subject, body }) => (
  <div aria-hidden="true" className="relative h-44 overflow-hidden rounded-2xl bg-gray-50 p-4 ring-1 ring-inset ring-gray-100">
    <div className="h-full overflow-hidden rounded-xl bg-white p-4 text-[11px] leading-relaxed text-gray-600 shadow-sm [&_h2]:!text-sm [&_h2]:!mt-0 [&_p]:!mb-2 [&_ul]:list-disc">
      <p className="mb-2 truncate text-xs font-semibold text-gray-900">{subject}</p>
      <div dangerouslySetInnerHTML={{ __html: textToEmailHtml(body) }} />
    </div>
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-gray-50 to-transparent" aria-hidden="true" />
  </div>
);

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
  const startWith = (t) => navigate('/admin/newsletter/write', { state: { compose: { subject: t.subject || '', body: t.textBody || '' } } });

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
    canManage && { label: 'Edit', icon: Pencil, onClick: () => navigate(`/admin/newsletter/templates/${t.id}`) },
    canManage && { label: t.isActive === false ? 'Turn on' : 'Turn off', icon: Power, onClick: () => toggle(t) },
    canManage && !t.isSystem && { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(t) },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Email templates"
        subtitle="Starting points for newsletters, so each one doesn't begin from a blank page."
        actions={<Button variant="primary" icon={Plus} disabled={!canManage} title={!canManage ? 'You need the Settings or Content permission' : undefined} onClick={() => navigate('/admin/newsletter/templates/new')}>New template</Button>}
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
            {!loading && !error && list.length === 0 ? (
              <p className="rounded-3xl bg-white p-5 text-sm text-gray-600">Your team has not made a template yet. Start from a ready-made one, or make your own.</p>
            ) : (
              <DataState
                loading={loading}
                error={error}
                isEmpty={rows.length === 0}
                onRetry={load}
                skeleton={<SkeletonCards count={3} columns="sm:grid-cols-2 xl:grid-cols-3" />}
                empty={{ message: 'No templates match your search.', actionLabel: 'Clear search', onAction: () => setSearch('') }}
              >
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {rows.map((t) => (
                    <article key={t.id} className="flex flex-col rounded-3xl bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)]">
                      <TemplatePicture subject={t.subject} body={t.textBody} />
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
            )}
            <section aria-labelledby="ready-made" className="pt-3">
              <h2 id="ready-made" className="text-lg font-medium text-gray-900">Ready-made templates</h2>
              <p className="mt-1 text-sm text-gray-500">Fill in the parts in [square brackets]. Make your own copy to change the wording for good.</p>
              <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {STARTERS.map((t) => (
                  <article key={t.id} className="flex flex-col rounded-3xl bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                    <TemplatePicture subject={t.subject} body={t.body} />
                    <div className="flex flex-1 flex-col px-3 pb-2 pt-4">
                      <h3 className="text-[16px] font-medium text-gray-900">{t.title}</h3>
                      <p className="mt-0.5 text-sm text-gray-500">{t.about}</p>
                      <div className="mt-auto space-y-2 pt-4">
                        <Button className="w-full" icon={FileText} onClick={() => startWith({ subject: t.subject, textBody: t.body })}>Use in a newsletter</Button>
                        {canManage && <Button variant="ghost" className="w-full" onClick={() => navigate('/admin/newsletter/templates/new', { state: { template: t } })}>Make my own copy</Button>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default NewsletterTemplatesPage;
