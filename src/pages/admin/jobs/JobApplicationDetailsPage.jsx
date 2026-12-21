/**
 * Job application details (admin) - C-077 redesign in the dashboard style.
 * One page instead of four tabs: what they wrote, experience, background, documents, then
 * assignment and activity. Approve / reject ask for an optional note (same status call).
 * Five states: loading (delayed skeleton), error (Try again), not found, populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Briefcase, CalendarDays, Check, CheckCircle2, Download, ExternalLink, FileText, Globe, Hash, Linkedin, Mail, MapPin,
  MessageSquareText, Phone, SearchX, ShieldCheck, Twitter, Facebook, Undo2, Wallet, X,
} from 'lucide-react';
import { addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import jobsService from '../../../services/jobsService';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
import AssignmentCard from '../../../components/admin/assignment/AssignmentCard';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { Avatar, BackLink, Button, CopyChip, Dialog, Field, PageHeader, Pill } from '../../../components/admin/ui/AdminKit';
import { APP_STATUS } from '../../../components/admin/jobs/jobsConfig';
import { experienceText, normalizeApplication } from '../../../utils/jobsAdmin';

const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const href = (u) => (u && !/^https?:\/\//i.test(u) ? `https://${u}` : u);
const pretty = (s) => (s ? String(s).replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase()) : null);

const Answer = ({ label, children }) => (children ? (
  <div className="py-3 first:pt-0 last:pb-0">
    <dt className="text-xs text-gray-500">{label}</dt>
    <dd className="mt-1 text-sm text-gray-900 whitespace-pre-line break-words">{children}</dd>
  </div>
) : null);

const DecisionDialog = ({ open, decision, name, saving, onCancel, onConfirm }) => {
  const [note, setNote] = useState('');
  const approve = decision === 'approved';
  return (
    <Dialog open={open} onClose={saving ? () => {} : onCancel} labelledBy="decision-title">
      <div className="p-6 sm:p-7">
        <span className={`flex h-11 w-11 items-center justify-center rounded-full ${approve ? 'bg-[#004fa2]/10 text-[#004fa2]' : 'bg-red-50 text-red-600'}`}>
          {approve ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
        </span>
        <h2 id="decision-title" className="mt-4 text-lg font-semibold text-gray-900">{approve ? `Approve ${name}?` : `Reject ${name}?`}</h2>
        <label className="mt-5 block">
          <span className="text-sm font-medium text-gray-700">{approve ? 'Note for the team' : 'Reason'}</span>
          <span className="text-xs text-gray-400"> · optional, kept with the application</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500}
            className="mt-2 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15" />
        </label>
        <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <Button onClick={onCancel} disabled={saving}>Cancel</Button>
          <Button variant={approve ? 'primary' : 'danger'} icon={approve ? Check : X} loading={saving} disabled={saving} onClick={() => onConfirm(note.trim())}>
            {approve ? 'Approve' : 'Reject'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

const JobApplicationDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [decision, setDecision] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    try {
      const data = await jobsService.getApplication(id);
      setApp(data ? normalizeApplication(data) : null);
    } catch (err) {
      if (err?.response?.status === 404) setApp(null);
      else setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const decide = async (status, note) => {
    setSaving(true);
    try {
      await jobsService.updateApplicationStatus(app.id, status, note);
      setApp((prev) => ({ ...prev, status, reviewNotes: note || prev.reviewNotes, reviewedAt: new Date().toISOString() }));
      setDecision(null);
      dispatch(addNotification({ type: 'success', message: status === 'approved' ? 'Application approved' : status === 'rejected' ? 'Application rejected' : 'Moved back to review' }));
    } catch {
      dispatch(addNotification({ type: 'error', message: "Couldn't update the application. Please try again." }));
    } finally {
      setSaving(false);
    }
  };

  const back = <BackLink to="/admin/jobs" label="Jobs" />;

  if (loading) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></div></AdminLayout>;
  if (loadError) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<div className="bg-white rounded-3xl"><ErrorState error={loadError} onRetry={load} /></div></div></AdminLayout>;
  if (!app) {
    return (
      <AdminLayout>
        <div className="max-w-[1480px] space-y-5">
          {back}
          <div className="bg-white rounded-3xl px-6 py-14 text-center">
            <SearchX className="mx-auto text-gray-300" size={36} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">Application not found</p>
            <p className="text-sm text-gray-500 mt-1">It may have been deleted, or it's assigned to someone else.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const links = [
    app.linkedin && { icon: Linkedin, label: 'LinkedIn', url: app.linkedin },
    app.website && { icon: Globe, label: 'Website', url: app.website },
    app.twitter && { icon: Twitter, label: 'X / Twitter', url: app.twitter },
    app.facebook && { icon: Facebook, label: 'Facebook', url: app.facebook },
  ].filter(Boolean);
  const docs = [
    app.resumeUrl && { label: 'CV / résumé', url: app.resumeUrl },
    app.additionalDocumentUrl && { label: 'Extra document', url: app.additionalDocumentUrl },
  ].filter(Boolean);
  const pending = app.status === 'pending';

  return (
    <AdminLayout>
      <PageHeader
        back={back}
        eyebrow={<><Pill config={APP_STATUS[app.status] || APP_STATUS.pending} /><span className="text-sm text-gray-400">Applied {when(app.appliedAt)}</span></>}
        title={app.name}
        subtitle={`For ${app.jobTitle}${app.title ? ` · ${app.title}` : ''}`}
        actions={pending ? (
          <>
            <Button variant="danger" icon={X} onClick={() => setDecision('rejected')}>Reject</Button>
            <Button variant="primary" icon={Check} onClick={() => setDecision('approved')}>Approve</Button>
          </>
        ) : (
          <Button icon={Undo2} loading={saving} onClick={() => decide('pending', '')}>Move back to review</Button>
        )}
      />

      <div className="max-w-[1480px] grid grid-cols-1 lg:grid-cols-12 gap-5 pb-8">
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-6">
            <CardHeader title="Why they want the job" icon={MessageSquareText} />
            <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-700">{app.message || 'No message given.'}</p>
            {app.coverLetter && app.coverLetter !== app.message && (
              <div className="mt-5 rounded-2xl bg-gray-50 p-4">
                <p className="text-xs text-gray-500">Cover letter</p>
                <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-gray-700">{app.coverLetter}</p>
              </div>
            )}
          </Card>

          <Card className="p-6">
            <CardHeader title="Experience and pay" icon={Briefcase} />
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
              {[
                ['Experience', experienceText(app.workExperience)],
                ['Current pay', app.currentSalary],
                ['Lives in', app.residence || app.city],
                ['Right to work', pretty(app.legalAuthorization)],
              ].map(([l, v]) => (
                <div key={l} className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs text-gray-500">{l}</p>
                  <p className="mt-1.5 font-medium text-gray-900 break-words">{v || '—'}</p>
                </div>
              ))}
            </div>
            <dl className="mt-5 divide-y divide-gray-100">
              <Answer label="How they heard about Zyra">{app.howDidYouKnowZyra}</Answer>
              <Answer label="How they found this job">{app.howDidYouKnowJob}</Answer>
              <Answer label="References">{app.references}</Answer>
            </dl>
          </Card>

          <Card className="p-6">
            <CardHeader title="Background" subtitle="Their own answers on the form" icon={ShieldCheck} />
            <dl className="divide-y divide-gray-100">
              <Answer label="Background check">{pretty(app.backgroundCheck)}</Answer>
              <Answer label="Criminal charges">{pretty(app.criminalCharges)}</Answer>
              <Answer label="Disability or support needs">{pretty(app.disability)}</Answer>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              {[['Said the information is true', app.certifyTruth], ['Accepted the privacy notice', app.agreePrivacy]].map(([l, ok]) => (
                <span key={l} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${ok ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                  <CheckCircle2 size={13} aria-hidden="true" />{l}{ok ? '' : ': no'}
                </span>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <Avatar name={app.name} size="lg" />
              <div className="min-w-0">
                <p className="text-xs text-gray-400">Applicant</p>
                <p className="text-lg font-medium text-gray-900 truncate">{app.name}</p>
              </div>
            </div>
            <div className="mt-5 space-y-4">
              <Field icon={Mail} label="Email"><a href={`mailto:${app.email}`} className="hover:text-[#004fa2] break-all">{app.email}</a></Field>
              {app.phoneNumber && <Field icon={Phone} label="Phone"><a href={`tel:${app.phoneNumber}`} className="hover:text-[#004fa2]">{app.phoneNumber}</a></Field>}
              {app.city && <Field icon={MapPin} label="City">{app.city}</Field>}
              <Field icon={CalendarDays} label="Applied">{when(app.appliedAt)}</Field>
            </div>
            {links.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {links.map((l) => {
                  const I = l.icon;
                  return (
                    <a key={l.label} href={href(l.url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-xs text-gray-700 hover:border-[#004fa2]/30 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                      <I size={13} aria-hidden="true" />{l.label}
                    </a>
                  );
                })}
              </div>
            )}
            <a href={`mailto:${app.email}?subject=${encodeURIComponent(`Your application: ${app.jobTitle}`)}`} className="mt-5 flex items-center justify-center gap-2 rounded-full border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:border-[#004fa2]/30 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
              <Mail size={15} aria-hidden="true" />Email applicant
            </a>
          </Card>

          <Card className="p-6">
            <CardHeader title="Documents" subtitle="Links work for a limited time" icon={FileText} />
            {docs.length ? (
              <ul className="space-y-2">
                {docs.map((d) => (
                  <li key={d.label}>
                    <a href={d.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3 text-sm hover:bg-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                      <FileText size={18} className="shrink-0 text-[#004fa2]" aria-hidden="true" />
                      <span className="flex-1 font-medium text-gray-900">{d.label}</span>
                      <ExternalLink size={15} className="text-gray-400" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-gray-500">No documents were attached.</p>}
            {docs.length > 0 && <p className="mt-3 flex items-center gap-1.5 text-xs text-gray-400"><Download size={12} aria-hidden="true" />Reload the page if a link has expired.</p>}
          </Card>

          {(app.reviewNotes || app.reviewedAt) && (
            <Card className="p-6">
              <p className="text-xs text-gray-500">Decision{app.reviewedAt ? ` · ${when(app.reviewedAt)}` : ''}</p>
              <p className="mt-1.5 text-sm text-gray-700 whitespace-pre-line break-words">{app.reviewNotes || 'No note was added.'}</p>
            </Card>
          )}

          <Card className="p-6 space-y-4">
            <Field icon={Hash} label="Application ID"><CopyChip value={app.id} label="Copy application ID" /></Field>
            {app.currentSalary && <Field icon={Wallet} label="Current pay">{app.currentSalary}</Field>}
          </Card>
        </div>

        <div className="lg:col-span-12 space-y-5">
          <AssignmentCard kind="job" recordId={id} />
          <ActivityPanel entity="JobApplication" entityId={id} />
        </div>
      </div>

      <DecisionDialog
        key={decision || 'none'}
        open={!!decision}
        decision={decision}
        name={app.name.split(' ')[0]}
        saving={saving}
        onCancel={() => setDecision(null)}
        onConfirm={(note) => decide(decision, note)}
      />
    </AdminLayout>
  );
};

export default JobApplicationDetailsPage;
