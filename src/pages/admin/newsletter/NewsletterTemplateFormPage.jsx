/** Make or change a newsletter template (admin) - C-146: a page, with the same editor and preview as writing a newsletter. */
import React, { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Save } from 'lucide-react';
import { addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import NewsletterEditor from '../../../components/admin/newsletter/NewsletterEditor';
import { createEmailTemplate, getEmailTemplate, updateEmailTemplate } from '../../../services/emailService';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import { BackLink, Button, PageHeader } from '../../../components/admin/ui/AdminKit';
import { templateNameFor, textToEmailHtml } from '../../../utils/newsletterView';

const NewsletterTemplateFormPage = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [form, setForm] = useState(id ? null : { title: state?.template?.title || '', subject: state?.template?.subject || '', body: state?.template?.body || '' });
  const [loadError, setLoadError] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const answer = await getEmailTemplate(id);
      const t = answer?.data || answer;
      setForm({ title: t.description || '', subject: t.subject || '', body: t.textBody || '' });
    } catch (err) { setLoadError(err); }
  }, [id]);
  useEffect(() => { if (id) load(); }, [id, load]);

  const write = (patch) => { setForm((f) => ({ ...f, ...patch })); setErrors({}); };
  const save = async () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Give it a name your team will recognise';
    if (!form.subject.trim()) e.subject = 'Add a subject line';
    if (!form.body.trim()) e.body = 'Write the message';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const data = { description: form.title.trim(), subject: form.subject.trim(), textBody: form.body.trim(), htmlBody: textToEmailHtml(form.body), category: 'marketing' };
    try {
      if (id) await updateEmailTemplate(id, data);
      else await createEmailTemplate({ ...data, name: templateNameFor(form.title) });
      dispatch(addNotification({ type: 'success', message: id ? 'Template saved' : 'Template created' }));
      navigate('/admin/newsletter/templates');
    } catch (err) {
      setErrors({ save: err.userMessage || "Couldn't save the template. Please try again." });
      setBusy(false);
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        back={<BackLink to="/admin/newsletter/templates" label="Email templates" />}
        title={id ? 'Edit template' : 'New template'}
        subtitle="A starting point your team can use again."
        actions={form && <Button variant="primary" icon={Save} loading={busy} disabled={busy} onClick={save}>{id ? 'Save template' : 'Create template'}</Button>}
      />
      <div className="max-w-[1480px] space-y-5 pb-8">
        {errors.save && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{errors.save}</p>}
        {loadError ? <div className="rounded-3xl bg-white"><ErrorState error={loadError} onRetry={load} /></div>
          : !form ? <DelayedSkeleton><SkeletonDetail /></DelayedSkeleton> : (
            <NewsletterEditor subject={form.subject} body={form.body} errors={errors} onSubject={(subject) => write({ subject })} onBody={(body) => write({ body })}>
              <div>
                <label htmlFor="tpl-name" className="text-sm font-medium text-gray-900">Template name</label>
                <input id="tpl-name" value={form.title} maxLength={80} onChange={(e) => write({ title: e.target.value })} aria-invalid={!!errors.title} aria-describedby={errors.title ? 'tpl-name-error' : undefined} className="mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20" />
                {errors.title && <p id="tpl-name-error" className="mt-1 text-xs text-red-600">{errors.title}</p>}
              </div>
            </NewsletterEditor>
          )}
      </div>
    </AdminLayout>
  );
};

export default NewsletterTemplateFormPage;
