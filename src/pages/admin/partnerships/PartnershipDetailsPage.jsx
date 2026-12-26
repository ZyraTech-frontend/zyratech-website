/**
 * One partnership application (admin) - C-145: a page instead of the box over the list, so it has its own address.
 * Approving also adds the organisation to the website's partners (API), so it is offered only until it is approved.
 * Five states: loading (delayed skeleton), not found, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Building2, CalendarClock, Check, Globe, Mail, MapPin, Phone, Sparkles, Trash2, User, X,
} from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
import PartnerLogo, { nameOf } from '../../../components/admin/partnerships/PartnerLogo';
import partnersService from '../../../services/partnersService';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import { BackLink, Button, CopyChip, Field, PageHeader, Pill } from '../../../components/admin/ui/AdminKit';
import { APPLICATION_STATUS, ORG_TYPES, TIMELINES, countryText } from '../../../components/admin/inbox/inboxConfig';

const CARD = 'rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-7';
const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const href = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);
const LINK = 'break-all text-[#004fa2] hover:underline';

const PartnershipDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [app, setApp] = useState(null);
  const [error, setError] = useState(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(null);
  const say = (type, message) => dispatch(addNotification({ type, message }));

  const load = useCallback(async () => {
    setError(null);
    setApp(null);
    try { setApp(await partnersService.getApplication(id)); } catch (err) { setError(err); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const decide = async (next) => {
    setSaving(next);
    try {
      await partnersService.updatePartnershipStatus(id, next, note.trim());
      setApp((a) => ({ ...a, status: next, reviewNotes: note.trim() || a.reviewNotes, reviewedAt: new Date().toISOString() }));
      setNote('');
      say('success', next === 'approved' ? `${nameOf(app)} approved and added to the website's partners` : `${nameOf(app)} rejected`);
    } catch (err) {
      say('error', err.userMessage || "Couldn't update the application. Please try again.");
    } finally {
      setSaving(null);
    }
  };

  const remove = () => dispatch(openConfirmDialog({
    title: 'Delete application',
    message: `Delete the application from ${nameOf(app)}? This can't be undone.${app.status === 'approved' ? ' The partner already on the website stays.' : ''}`,
    confirmText: 'Delete',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await partnersService.deletePartnership(id);
        say('success', 'Application deleted');
        navigate('/admin/partnerships');
      } catch (err) { say('error', err.userMessage || "Couldn't delete the application. Please try again."); }
    },
  }));

  const back = <BackLink to="/admin/partnerships" label="Partnership applications" />;
  if (!app) {
    return (
      <AdminLayout>
        <PageHeader back={back} title="Application" />
        <div className="max-w-[1480px] pb-8">
          {!error ? <DelayedSkeleton><SkeletonDetail /></DelayedSkeleton>
            : error.response?.status === 404 ? (
              <div className="rounded-3xl bg-white px-6 py-14 text-center">
                <p className="font-medium text-gray-900">This application is no longer here</p>
                <p className="mt-1 text-sm text-gray-500">It may have been deleted.</p>
              </div>
            ) : <div className="rounded-3xl bg-white"><ErrorState error={error} onRetry={load} /></div>}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <PageHeader
        back={back}
        eyebrow={<Pill config={APPLICATION_STATUS[app.status] || APPLICATION_STATUS.pending} />}
        title={nameOf(app)}
        subtitle={`${app.partnershipType || 'Partnership'} · applied ${when(app.createdAt)}`}
      />
      <div className="grid max-w-[1480px] items-start gap-5 pb-8 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <section className={CARD}>
            <h2 className="text-lg font-medium text-gray-900">What they want</h2>
            {app.message && <p className="mt-4 whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-700">{app.message}</p>}
            {app.interests?.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">{app.interests.map((x) => <li key={x} className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700">{x}</li>)}</ul>
            )}
            <div className="mt-6 grid gap-x-6 gap-y-5 border-t border-gray-100 pt-6 sm:grid-cols-2">
              <Field icon={Sparkles} label="Partnership type">{app.partnershipType || 'Not given'}</Field>
              <Field icon={CalendarClock} label="Timeline">{TIMELINES[app.timeline] || app.timeline || 'Not given'}</Field>
            </div>
          </section>

          <section className={CARD}>
            <div className="flex items-center gap-4">
              <PartnerLogo p={app} size="lg" />
              <h2 className="text-lg font-medium text-gray-900">Organisation</h2>
            </div>
            <div className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <Field icon={Building2} label="Type">{ORG_TYPES[app.organizationType] || app.organizationType || 'Not given'}</Field>
              <Field icon={MapPin} label="Country">{countryText(app.country) || 'Not given'}</Field>
              <Field icon={Globe} label="Website">{app.website ? <a href={href(app.website)} target="_blank" rel="noopener noreferrer" className={LINK}>{app.website}</a> : 'Not given'}</Field>
            </div>
          </section>
          <ActivityPanel entity="PartnershipApplication" entityId={id} />
        </div>

        <aside className="space-y-5 xl:col-span-4">
          <section className={CARD}>
            <h2 className="text-lg font-medium text-gray-900">Decision</h2>
            {app.status !== 'pending' && <p className="mt-2 text-sm text-gray-600">{app.status === 'approved' ? 'Approved, and shown with the partners on the website.' : 'Rejected.'}{app.reviewedAt ? ` ${when(app.reviewedAt)}.` : ''}</p>}
            {app.reviewNotes && <p className="mt-4 whitespace-pre-line break-words rounded-2xl bg-gray-50 p-4 text-sm text-gray-700">{app.reviewNotes}</p>}
            {app.status !== 'approved' && (
              <>
                <label className="mt-4 block">
                  <span className="text-sm font-medium text-gray-900">Note for the team <span className="font-normal text-gray-500">· optional</span></span>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} className="mt-2 w-full resize-y rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20" />
                </label>
                <div className="mt-4 space-y-2">
                  <Button variant="primary" icon={Check} className="w-full" loading={saving === 'approved'} disabled={!!saving} onClick={() => decide('approved')}>Approve and add to website</Button>
                  {app.status === 'pending' && <Button variant="danger" icon={X} className="w-full" loading={saving === 'rejected'} disabled={!!saving} onClick={() => decide('rejected')}>Reject</Button>}
                </div>
              </>
            )}
          </section>

          <section className={CARD}>
            <h2 className="text-lg font-medium text-gray-900">Contact person</h2>
            <div className="mt-5 space-y-5">
              <Field icon={User} label="Name">{app.contactName || 'Not given'}{app.position && <span className="font-normal text-gray-500"> · {app.position}</span>}</Field>
              <Field icon={Mail} label="Email">{app.email ? <span className="block space-y-2"><a href={`mailto:${app.email}`} className={LINK}>{app.email}</a><span className="block"><CopyChip value={app.email} label="Copy email address" mono={false} /></span></span> : 'Not given'}</Field>
              <Field icon={Phone} label="Phone">{app.phone ? <a href={`tel:${app.phone}`} className={LINK}>{app.phone}</a> : 'Not given'}</Field>
            </div>
          </section>
          <Button variant="danger" icon={Trash2} className="w-full" onClick={remove}>Delete application</Button>
        </aside>
      </div>
    </AdminLayout>
  );
};

export default PartnershipDetailsPage;
