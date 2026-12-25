/**
 * Job details (admin) - C-077 redesign in the dashboard style.
 * Five states: loading (delayed skeleton), error (Try again), not found, populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Briefcase, Building2, CalendarClock, CheckCircle2, Edit3, ExternalLink, EyeOff, Gift, Globe, Hash, ListChecks, MapPin, SearchX, Target,
  Users, Wallet,
} from 'lucide-react';
import { addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import jobsService from '../../../services/jobsService';
import { useAuth } from '../../../hooks/useAuth';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { Avatar, BackLink, Button, CopyChip, Field, PageHeader, Pill } from '../../../components/admin/ui/AdminKit';
import { APP_STATUS, JOB_STATUS } from '../../../components/admin/jobs/jobsConfig';
import { appStats, jobLevelLabel, normalizeApplication, normalizeJob } from '../../../utils/jobsAdmin';
import { timeAgo } from '../../../utils/activityLogView';
import { formatCourseDate } from '../../../utils/courseSchedule';

const List = ({ items, icon: Icon }) => (
  <ul className="space-y-2.5">
    {items.map((t, i) => (
      <li key={`${i}-${t}`} className="flex gap-3 text-[15px] leading-relaxed text-gray-700">
        <Icon size={17} className="mt-1 shrink-0 text-[#004fa2]" aria-hidden="true" />
        <span className="break-words">{t}</span>
      </li>
    ))}
  </ul>
);

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userPermissions, userRole } = useAuth();
  const canJobs = userRole === 'super_admin' || (userPermissions || []).includes('jobs');

  const [job, setJob] = useState(null);
  const [apps, setApps] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    try {
      const data = await jobsService.getJob(id);
      const j = data ? normalizeJob(data) : null;
      setJob(j);
      if (j) {
        jobsService.getJobApplications(id, { limit: 100 })
          .then((rows) => setApps((Array.isArray(rows) ? rows : []).map((a) => normalizeApplication(a, j))))
          .catch(() => setApps([]));
      }
    } catch (err) {
      if (err?.response?.status === 404) setJob(null);
      else setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const togglePublish = async () => {
    const next = job.status === 'active' ? 'draft' : 'active';
    try {
      await jobsService.updateJob(job.id, { status: next });
      setJob((prev) => normalizeJob({ ...prev, status: next }));
      dispatch(addNotification({ type: 'success', message: next === 'active' ? 'The job is open on the website' : 'The job moved to drafts' }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err?.response?.data?.error?.message || "Couldn't update the job. Please try again." }));
    }
  };

  const back = <BackLink to="/admin/jobs" label="All jobs" />;

  if (loading) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></div></AdminLayout>;
  if (loadError) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<div className="bg-white rounded-3xl"><ErrorState error={loadError} onRetry={load} /></div></div></AdminLayout>;
  if (!job) {
    return (
      <AdminLayout>
        <div className="max-w-[1480px] space-y-5">
          {back}
          <div className="bg-white rounded-3xl px-6 py-14 text-center">
            <SearchX className="mx-auto text-gray-300" size={36} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">Job not found</p>
            <p className="text-sm text-gray-500 mt-1">It may have been deleted.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const stats = appStats(apps || []);
  const open = job.status === 'active';

  return (
    <AdminLayout>
      <PageHeader
        back={back}
        eyebrow={<><Pill config={JOB_STATUS[job.shownStatus] || JOB_STATUS.draft} /><span className="text-sm text-gray-400">{job.typeLabel}</span></>}
        title={job.title}
        subtitle={[job.locations.join(', '), job.department, job.createdAt && `posted ${/^(Just|Yesterday)/.test(timeAgo(job.createdAt)) ? timeAgo(job.createdAt).toLowerCase() : timeAgo(job.createdAt)}`].filter(Boolean).join(' · ')}
        actions={(
          <>
            {open && (
              <a href={`/jobs/${job.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-gray-700 ring-1 ring-gray-200 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                <ExternalLink size={16} aria-hidden="true" />View on website
              </a>
            )}
            {canJobs && <Button icon={open ? EyeOff : Globe} onClick={togglePublish}>{open ? 'Move to drafts' : 'Publish'}</Button>}
            {canJobs && <Button variant="primary" icon={Edit3} onClick={() => navigate(`/admin/jobs/edit/${job.id}`)}>Edit job</Button>}
          </>
        )}
      />

      <div className="max-w-[1480px] grid grid-cols-1 lg:grid-cols-12 gap-5 pb-8">
        <div className="lg:col-span-8 space-y-5">
          <Card className="p-6">
            <CardHeader title="About the role" icon={Briefcase} />
            <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-gray-700">{job.description || 'No description yet.'}</p>
          </Card>
          {job.responsibilities.length > 0 && (
            <Card className="p-6">
              <CardHeader title="What they'll do" subtitle={`${job.responsibilities.length} responsibilities`} icon={Target} />
              <List items={job.responsibilities} icon={CheckCircle2} />
            </Card>
          )}
          {job.requirements.length > 0 && (
            <Card className="p-6">
              <CardHeader title="What we're looking for" subtitle={`${job.requirements.length} requirements`} icon={ListChecks} />
              <List items={job.requirements} icon={CheckCircle2} />
            </Card>
          )}
          {job.benefits.length > 0 && (
            <Card className="p-6">
              <CardHeader title="What we offer" icon={Gift} />
              <List items={job.benefits} icon={CheckCircle2} />
            </Card>
          )}
        </div>

        <div className="lg:col-span-4 space-y-5">
          <section className="rounded-3xl bg-[#004fa2] p-6 text-white">
            <p className="text-sm text-white/70">Applications</p>
            <p className="mt-2 text-5xl font-medium tabular-nums tracking-tight">{apps ? stats.total : '…'}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/10 p-3 text-center text-xs">
              {[['To review', stats.pending], ['Approved', stats.approved], ['Rejected', stats.rejected]].map(([l, n]) => (
                <div key={l}><p className="text-lg font-medium tabular-nums">{apps ? n : '…'}</p><p className="text-white/70">{l}</p></div>
              ))}
            </div>
            {apps && apps.length > 0 && (
              <ul className="mt-4 space-y-1">
                {apps.slice(0, 4).map((a) => (
                  <li key={a.id}>
                    <Link to={`/admin/jobs/applications/${a.id}`} className="flex items-center gap-3 rounded-2xl px-2 py-2 hover:bg-white/10 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90">
                      <Avatar name={a.name} size="sm" onBlue />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm">{a.name}</span>
                        <span className="block text-xs text-white/60">{timeAgo(a.appliedAt)}</span>
                      </span>
                      <span className="text-xs text-white/70">{(APP_STATUS[a.status] || APP_STATUS.pending).label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Card className="p-6 space-y-4">
            <Field icon={Briefcase} label="Type">{job.typeLabel}</Field>
            {jobLevelLabel(job.level) && <Field icon={Users} label="Level">{jobLevelLabel(job.level)}</Field>}
            <Field icon={MapPin} label="Location">{job.locations.join(', ') || 'Not set'}</Field>
            {job.department && <Field icon={Building2} label="Team">{job.department}</Field>}
            {job.salary && <Field icon={Wallet} label="Pay">{job.salary}</Field>}
            <Field icon={CalendarClock} label="Application deadline">
              {job.applicationDeadline ? `${formatCourseDate(job.applicationDeadline)}${job.isExpired ? ' (passed)' : ''}` : 'No deadline'}
            </Field>
            <Field icon={Hash} label="Job ID"><CopyChip value={job.id} label="Copy job ID" /></Field>
          </Card>
        </div>

        <div className="lg:col-span-12">
          <ActivityPanel entity="JobListing" entityId={id} />
        </div>
      </div>
    </AdminLayout>
  );
};

export default JobDetailsPage;
