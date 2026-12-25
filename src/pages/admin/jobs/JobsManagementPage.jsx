/**
 * Jobs (admin) - C-077 redesign in the dashboard style: job listings and applications.
 * Applications are loaded per job (up to 100 each) so each one knows its job; the date is the
 * API's `submittedAt`. Assignment (D-023) stays super-admin only.
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  Briefcase, Edit3, ExternalLink, Eye, EyeOff, Globe, Mail, MapPin, Plus, Trash2, Users,
} from 'lucide-react';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import jobsService from '../../../services/jobsService';
import useAdminAccess from '../../../hooks/useAdminAccess';
import AssignedTo from '../../../components/admin/assignment/AssignedTo';
import BulkAssignBar from '../../../components/admin/assignment/BulkAssignBar';
import { DataState, SkeletonCards, SkeletonTable } from '../../../components/states';
import {
  ActionsMenu, Avatar, Button, PageHeader, Pager, Pill, SearchInput, Select, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { appStats, countsByJob, normalizeApplication, normalizeJob } from '../../../utils/jobsAdmin';
import { timeAgo } from '../../../utils/activityLogView';
import { formatCourseDate } from '../../../utils/courseSchedule';
import { APP_STATUS, JOB_STATUS } from '../../../components/admin/jobs/jobsConfig';

const JOBS_PER_PAGE = 9;
const APPS_PER_PAGE = 15;
const NO_ACCESS = 'You need the Jobs permission';

const JobsManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userPermissions, userRole } = useAuth();
  const { isSuper } = useAdminAccess();
  const perms = userPermissions || [];
  const canJobs = userRole === 'super_admin' || perms.includes('jobs');

  const [tab, setTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(true);
  const [error, setError] = useState(null);

  // job filters
  const [jobSearch, setJobSearch] = useState('');
  const [jobStatus, setJobStatus] = useState('all');
  const [jobType, setJobType] = useState('all');
  const [jobPage, setJobPage] = useState(1);
  // application filters
  const [appSearch, setAppSearch] = useState('');
  const [appStatus, setAppStatus] = useState('all');
  const [appJob, setAppJob] = useState('all');
  const [assigned, setAssigned] = useState('all');
  const [appPage, setAppPage] = useState(1);
  const [picked, setPicked] = useState([]);

  const loadApps = useCallback(async (list) => {
    setAppsLoading(true);
    const perJob = await Promise.all(list.map((job) => jobsService.getJobApplications(job.id, { limit: 100 })
      .then((rows) => (Array.isArray(rows) ? rows.map((a) => normalizeApplication(a, job)) : []))
      .catch(() => [])));
    setApps(perJob.flat().sort((a, b) => new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0)));
    setAppsLoading(false);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await jobsService.getAllJobsAdmin({ limit: 100 });
      const list = (Array.isArray(data) ? data : []).map(normalizeJob);
      setJobs(list);
      loadApps(list);
    } catch (err) {
      setError(err);
      setJobs([]);
      setAppsLoading(false);
    } finally {
      setLoading(false);
    }
  }, [loadApps]);

  useEffect(() => { load(); }, [load]);

  const counts = useMemo(() => countsByJob(apps), [apps]);
  const aStats = useMemo(() => appStats(apps), [apps]);
  const jStats = useMemo(() => ({
    total: jobs.length,
    active: jobs.filter((j) => j.shownStatus === 'active').length,
    draft: jobs.filter((j) => j.status === 'draft').length,
    closed: jobs.filter((j) => ['closed', 'expired'].includes(j.shownStatus)).length,
  }), [jobs]);
  const types = useMemo(() => [...new Set(jobs.map((j) => j.typeLabel))].sort(), [jobs]);

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return jobs
      .filter((j) => jobStatus === 'all' || j.shownStatus === jobStatus || (jobStatus === 'closed' && j.shownStatus === 'expired'))
      .filter((j) => jobType === 'all' || j.typeLabel === jobType)
      .filter((j) => !q || [j.title, j.description, j.department, ...j.locations].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [jobs, jobSearch, jobStatus, jobType]);

  const filteredApps = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return apps
      .filter((a) => appStatus === 'all' || a.status === appStatus)
      .filter((a) => appJob === 'all' || a.jobId === appJob)
      .filter((a) => !(isSuper && assigned === 'unassigned') || !a.assignedToId)
      .filter((a) => !q || [a.name, a.email, a.jobTitle, a.phoneNumber].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [apps, appSearch, appStatus, appJob, assigned, isSuper]);

  const jobPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const jp = Math.min(jobPage, jobPages);
  const jobRows = filteredJobs.slice((jp - 1) * JOBS_PER_PAGE, jp * JOBS_PER_PAGE);
  const appPages = Math.max(1, Math.ceil(filteredApps.length / APPS_PER_PAGE));
  const ap = Math.min(appPage, appPages);
  const appRows = filteredApps.slice((ap - 1) * APPS_PER_PAGE, ap * APPS_PER_PAGE);

  const denied = () => dispatch(addNotification({ type: 'error', title: 'Permission required', message: 'You do not have permission to manage job listings.', duration: 6000 }));
  const resetJobs = () => { setJobSearch(''); setJobStatus('all'); setJobType('all'); setJobPage(1); };
  const resetApps = () => { setAppSearch(''); setAppStatus('all'); setAppJob('all'); setAssigned('all'); setAppPage(1); setPicked([]); };

  const togglePublish = async (job) => {
    if (!canJobs) { denied(); return; }
    const next = job.status === 'active' ? 'draft' : 'active';
    try {
      await jobsService.updateJob(job.id, { status: next });
      setJobs((prev) => prev.map((j) => (j.id === job.id ? normalizeJob({ ...j, status: next }) : j)));
      dispatch(addNotification({ type: 'success', message: next === 'active' ? `"${job.title}" is open on the website` : `"${job.title}" moved to drafts` }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err?.response?.data?.error?.message || "Couldn't update the job. Please try again." }));
    }
  };

  const remove = (job) => {
    if (!canJobs) { denied(); return; }
    const n = counts[job.id]?.total || 0;
    dispatch(openConfirmDialog({
      title: 'Delete job',
      message: `Delete "${job.title}"?${n ? ` Its ${n} application${n === 1 ? '' : 's'} will be deleted too.` : ''} This can't be undone.`,
      isDangerous: true,
      onConfirm: async () => {
        try {
          await jobsService.deleteJob(job.id);
          setJobs((prev) => prev.filter((j) => j.id !== job.id));
          setApps((prev) => prev.filter((a) => a.jobId !== job.id));
          dispatch(addNotification({ type: 'success', message: 'Job deleted' }));
        } catch {
          dispatch(addNotification({ type: 'error', message: "Couldn't delete the job. Please try again." }));
        }
      },
    }));
  };

  const jobMenu = (j) => [
    { label: 'Open', icon: Eye, onClick: () => navigate(`/admin/jobs/${j.id}`) },
    { label: 'Edit', icon: Edit3, onClick: () => (canJobs ? navigate(`/admin/jobs/edit/${j.id}`) : denied()), disabled: !canJobs, reason: NO_ACCESS },
    { label: j.status === 'active' ? 'Move to drafts' : 'Publish', icon: j.status === 'active' ? EyeOff : Globe, onClick: () => togglePublish(j), disabled: !canJobs, reason: NO_ACCESS },
    (counts[j.id]?.total || 0) > 0 && { label: 'See applications', icon: Users, onClick: () => { setTab('apps'); setAppJob(j.id); setAppPage(1); } },
    j.status === 'active' && { label: 'Open on the website', icon: ExternalLink, onClick: () => window.open(`/jobs/${j.id}`, '_blank', 'noopener,noreferrer') },
    { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(j), disabled: !canJobs, reason: NO_ACCESS },
  ];

  const appMenu = (a) => [
    { label: 'Open application', icon: Eye, onClick: () => navigate(`/admin/jobs/applications/${a.id}`) },
    { label: 'Email applicant', icon: Mail, onClick: () => { window.location.href = `mailto:${a.email}`; } },
  ];

  const allPicked = appRows.length > 0 && appRows.every((a) => picked.includes(a.id));

  return (
    <AdminLayout>
      <PageHeader
        title="Jobs"
        subtitle="Job listings on the website and the people who applied."
        actions={<Button variant="primary" icon={Plus} onClick={() => (canJobs ? navigate('/admin/jobs/new') : denied())} title={!canJobs ? NO_ACCESS : undefined}>Post a job</Button>}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && !error && jobs.length > 0 && (
          <StatRow items={[
            { label: 'Open jobs', value: jStats.active, sub: `${jStats.draft} draft · ${jStats.closed} closed` },
            { label: 'Applications', value: appsLoading ? '…' : aStats.total, sub: `For ${jStats.total} job${jStats.total === 1 ? '' : 's'}`, onClick: () => { setTab('apps'); resetApps(); } },
            { label: 'To review', value: appsLoading ? '…' : aStats.pending, sub: aStats.pending ? 'Waiting for a decision' : 'All caught up', onClick: () => { setTab('apps'); resetApps(); setAppStatus('pending'); }, active: tab === 'apps' && appStatus === 'pending' },
            { label: 'Approved', value: appsLoading ? '…' : aStats.approved, onClick: () => { setTab('apps'); resetApps(); setAppStatus('approved'); }, active: tab === 'apps' && appStatus === 'approved' },
          ]} />
        )}

        <div role="tablist" aria-label="Jobs or applications" className="flex gap-6 border-b border-gray-200">
          {[['jobs', 'Job listings', jStats.total], ['apps', 'Applications', aStats.total]].map(([key, label, n]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-1 pb-3 text-[15px] outline-none focus-visible:text-[#004fa2] ${tab === key ? 'border-[#004fa2] font-medium text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
              {label}
              <span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${tab === key ? 'bg-[#004fa2]/10 text-[#004fa2]' : 'bg-gray-100 text-gray-500'}`}>{n}</span>
            </button>
          ))}
        </div>

        {tab === 'jobs' ? (
          <>
            <Toolbar>
              <Tabs
                label="Filter by status"
                value={jobStatus}
                onChange={(v) => { setJobStatus(v); setJobPage(1); }}
                items={[
                  { value: 'all', label: 'All', count: jStats.total },
                  { value: 'active', label: 'Open', count: jStats.active },
                  { value: 'draft', label: 'Drafts', count: jStats.draft },
                  ...(jStats.closed ? [{ value: 'closed', label: 'Closed', count: jStats.closed }] : []),
                ]}
              />
              <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
                <SearchInput value={jobSearch} onChange={(v) => { setJobSearch(v); setJobPage(1); }} placeholder="Search title, team, location…" />
                <Select label="Type" value={jobType} onChange={(v) => { setJobType(v); setJobPage(1); }} options={[{ value: 'all', label: 'All types' }, ...types.map((t) => ({ value: t, label: t }))]} />
                {(jobSearch || jobStatus !== 'all' || jobType !== 'all') && <Button variant="ghost" className="px-3" onClick={resetJobs}>Clear</Button>}
              </div>
            </Toolbar>

            <DataState
              loading={loading}
              error={error}
              isEmpty={jobRows.length === 0}
              onRetry={load}
              skeleton={<SkeletonCards count={6} columns="sm:grid-cols-2 xl:grid-cols-3" />}
              empty={jobs.length > 0
                ? { message: 'No jobs match these filters.', actionLabel: 'Clear filters', onAction: resetJobs }
                : { message: 'No jobs yet.', actionLabel: 'Post a job', onAction: () => (canJobs ? navigate('/admin/jobs/new') : denied()) }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {jobRows.map((j) => {
                  const c = counts[j.id] || { total: 0, pending: 0 };
                  return (
                    <article key={j.id} className="flex flex-col rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] transition-shadow">
                      <div className="flex items-start justify-between gap-3">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#004fa2]/10 text-[#004fa2]"><Briefcase size={19} aria-hidden="true" /></span>
                        <div className="flex items-center gap-1">
                          <Pill config={JOB_STATUS[j.shownStatus] || JOB_STATUS.draft} />
                          <ActionsMenu items={jobMenu(j)} label={`Actions for ${j.title}`} />
                        </div>
                      </div>
                      <Link to={`/admin/jobs/${j.id}`} className="mt-4 text-lg font-medium leading-snug text-gray-900 line-clamp-2 hover:text-[#004fa2] outline-none focus-visible:underline break-words">{j.title}</Link>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                        <span>{j.typeLabel}</span>
                        {j.locations.length > 0 && <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden="true" />{j.locations.join(', ')}</span>}
                        {j.department && <span>{j.department}</span>}
                      </p>
                      <p className="mt-3 text-sm text-gray-500 line-clamp-2 break-words">{j.description || 'No description yet.'}</p>
                      <div className="mt-auto pt-5">
                        <button
                          type="button"
                          onClick={() => { setTab('apps'); resetApps(); setAppJob(j.id); }}
                          disabled={!c.total}
                          className="flex w-full items-center justify-between rounded-2xl bg-gray-50 px-4 py-3 text-sm text-left enabled:hover:bg-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 disabled:cursor-default"
                        >
                          <span className="inline-flex items-center gap-2 text-gray-700"><Users size={15} aria-hidden="true" />{appsLoading ? 'Counting…' : `${c.total} application${c.total === 1 ? '' : 's'}`}</span>
                          {c.pending > 0 && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">{c.pending} to review</span>}
                        </button>
                        <p className="mt-3 text-xs text-gray-400">Posted {timeAgo(j.createdAt)}{j.applicationDeadline && ` · ${j.isExpired ? 'Closed' : 'Apply by'} ${formatCourseDate(j.applicationDeadline)}`}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
              <div className="mt-5"><Pager page={jp} total={filteredJobs.length} perPage={JOBS_PER_PAGE} onPage={setJobPage} /></div>
            </DataState>
          </>
        ) : (
          <>
            <Toolbar>
              <Tabs
                label="Filter by status"
                value={appStatus}
                onChange={(v) => { setAppStatus(v); setAppPage(1); }}
                items={[
                  { value: 'all', label: 'All', count: aStats.total },
                  { value: 'pending', label: 'To review', count: aStats.pending },
                  { value: 'approved', label: 'Approved', count: aStats.approved },
                  { value: 'rejected', label: 'Rejected', count: aStats.rejected },
                ]}
              />
              <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
                <SearchInput value={appSearch} onChange={(v) => { setAppSearch(v); setAppPage(1); }} placeholder="Search name, email, job…" />
                <Select label="Job" value={appJob} onChange={(v) => { setAppJob(v); setAppPage(1); }} options={[{ value: 'all', label: 'All jobs' }, ...jobs.map((j) => ({ value: j.id, label: j.title }))]} />
                {isSuper && (
                  <Select label="Assignment" value={assigned} onChange={(v) => { setAssigned(v); setAppPage(1); setPicked([]); }} options={[{ value: 'all', label: 'Anyone' }, { value: 'unassigned', label: `Unassigned (${aStats.unassigned})` }]} />
                )}
                {(appSearch || appStatus !== 'all' || appJob !== 'all' || assigned !== 'all') && <Button variant="ghost" className="px-3" onClick={resetApps}>Clear</Button>}
              </div>
            </Toolbar>

            {isSuper && picked.length > 0 && (
              <BulkAssignBar
                kind="job"
                selectedIds={picked}
                onClear={() => setPicked([])}
                onDone={(text, isError) => {
                  dispatch(addNotification({ type: isError ? 'error' : 'success', message: text }));
                  if (!isError) { setPicked([]); loadApps(jobs); }
                }}
              />
            )}

            <DataState
              loading={loading || appsLoading}
              error={error}
              isEmpty={appRows.length === 0}
              onRetry={load}
              skeleton={<SkeletonTable />}
              empty={apps.length > 0
                ? { message: 'No applications match these filters.', actionLabel: 'Clear filters', onAction: resetApps }
                : { message: 'No applications yet. People who apply on the website will appear here.' }}
            >
              <section className="bg-white rounded-3xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-400">
                        {isSuper && (
                          <th className="w-12 px-5 py-3">
                            <input
                              type="checkbox"
                              aria-label="Select all on this page"
                              checked={allPicked}
                              onChange={(e) => setPicked(e.target.checked ? [...new Set([...picked, ...appRows.map((a) => a.id)])] : picked.filter((id) => !appRows.some((a) => a.id === id)))}
                              className="h-4 w-4 rounded border-gray-300 text-[#004fa2] focus:ring-[#004fa2]/30"
                            />
                          </th>
                        )}
                        <th className="px-5 py-3 font-medium">Applicant</th>
                        <th className="px-5 py-3 font-medium">Job</th>
                        {isSuper && <th className="px-5 py-3 font-medium">Assigned to</th>}
                        <th className="px-5 py-3 font-medium">Applied</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {appRows.map((a) => (
                        <tr key={a.id} className="border-t border-gray-100 hover:bg-gray-50/70">
                          {isSuper && (
                            <td className="px-5 py-3.5">
                              <input
                                type="checkbox"
                                aria-label={`Select ${a.name}`}
                                checked={picked.includes(a.id)}
                                onChange={(e) => setPicked(e.target.checked ? [...picked, a.id] : picked.filter((id) => id !== a.id))}
                                className="h-4 w-4 rounded border-gray-300 text-[#004fa2] focus:ring-[#004fa2]/30"
                              />
                            </td>
                          )}
                          <td className="px-5 py-3.5">
                            <Link to={`/admin/jobs/applications/${a.id}`} className="flex items-center gap-3 min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 rounded-xl">
                              <Avatar name={a.name} />
                              <span className="min-w-0">
                                <span className="block font-medium text-gray-900 truncate max-w-[240px]">{a.name}</span>
                                <span className="block text-xs text-gray-500 truncate max-w-[240px]">{a.email}</span>
                              </span>
                            </Link>
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="text-gray-900 truncate max-w-[260px]">{a.jobTitle}</p>
                            {a.jobType && <p className="text-xs text-gray-500">{a.jobType}</p>}
                          </td>
                          {isSuper && <td className="px-5 py-3.5"><AssignedTo name={a.assignedToName} avatar={a.assignedToAvatar} size={22} /></td>}
                          <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap" title={a.appliedAt ? new Date(a.appliedAt).toLocaleString('en-GB') : undefined}>{timeAgo(a.appliedAt)}</td>
                          <td className="px-5 py-3.5"><Pill config={APP_STATUS[a.status] || APP_STATUS.pending} /></td>
                          <td className="px-5 py-3.5"><div className="flex justify-end"><ActionsMenu items={appMenu(a)} label={`Actions for ${a.name}`} /></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="lg:hidden divide-y divide-gray-100">
                  {appRows.map((a) => (
                    <li key={a.id} className="flex items-start gap-3 p-4">
                      <Avatar name={a.name} />
                      <Link to={`/admin/jobs/applications/${a.id}`} className="min-w-0 flex-1">
                        <span className="block font-medium text-gray-900 truncate">{a.name}</span>
                        <span className="block text-xs text-gray-500 truncate">{a.jobTitle}</span>
                        <span className="mt-2 flex flex-wrap items-center gap-2">
                          <Pill config={APP_STATUS[a.status] || APP_STATUS.pending} />
                          <span className="text-xs text-gray-400">{timeAgo(a.appliedAt)}</span>
                        </span>
                      </Link>
                      <ActionsMenu items={appMenu(a)} label={`Actions for ${a.name}`} />
                    </li>
                  ))}
                </ul>

                <div className="border-t border-gray-100 px-5 py-4">
                  <Pager page={ap} total={filteredApps.length} perPage={APPS_PER_PAGE} onPage={setAppPage} />
                </div>
              </section>
            </DataState>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default JobsManagementPage;
