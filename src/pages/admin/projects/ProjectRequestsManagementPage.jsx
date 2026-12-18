/**
 * Project requests (admin) - C-072 redesign in the dashboard style.
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Eye, Layers, Mail, Scale, Trash2, X,
} from 'lucide-react';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import PageIntro from '../../../components/admin/layout/PageIntro';
import projectRequestService from '../../../services/projectRequestService';
import { useAuth } from '../../../hooks/useAuth';
import { canAccessFeature, isSuperAdmin, checkPermissionAndShowError } from '../../../utils/permissionHelper';
import { DataState, SkeletonTable } from '../../../components/states';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import {
  ActionsMenu, Avatar, PackagePill, RequestStatusPill, ReviewDialog, SearchInput, Select, Tabs,
} from '../../../components/admin/projects/ProjectAdminUI';
import { PACKAGE } from '../../../components/admin/projects/projectAdminConfig';
import { ageText, pretty, requestStats, submittedText } from '../../../utils/projectAdmin';

const PER_PAGE = 10;
const NO_ACCESS = 'You need the Software projects permission';

const ProjectRequestsManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userRole, userPermissions } = useAuth();
  const canManage = isSuperAdmin(userRole) || canAccessFeature(userPermissions, userRole, 'projects');

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [pkg, setPkg] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [review, setReview] = useState(null); // { request, decision }
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await projectRequestService.getAdminProjectRequests({ limit: 1000 });
      setRequests(response.requests || []);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => requestStats(requests), [requests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests
      .filter((r) => status === 'all' || r.status === status)
      .filter((r) => pkg === 'all' || r.packageType === pkg)
      .filter((r) => !q || [r.fullName, r.email, r.projectTitle, r.company].some((v) => String(v || '').toLowerCase().includes(q)))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [requests, search, pkg, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const filtersOn = search || pkg !== 'all' || status !== 'all';

  const resetFilters = () => { setSearch(''); setPkg('all'); setStatus('all'); setPage(1); };
  const denied = () => checkPermissionAndShowError(userPermissions, userRole, 'projects', dispatch, 'Software Projects', 'Software');

  const startReview = (request, decision) => (canManage ? setReview({ request, decision }) : denied());

  const confirmReview = async (notes) => {
    const { request, decision } = review;
    setSaving(true);
    try {
      const updated = await projectRequestService.updateProjectRequestStatus(request.id, { status: decision, reviewNotes: notes });
      setRequests((prev) => prev.map((r) => (r.id === request.id ? { ...r, ...(updated || {}), status: decision, reviewNotes: notes } : r)));
      setReview(null);
      dispatch(addNotification({ type: 'success', message: `${request.projectTitle} ${decision === 'approved' ? 'approved' : 'rejected'}` }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: `Couldn't update the request: ${err.message}` }));
    } finally {
      setSaving(false);
    }
  };

  const remove = (request) => {
    if (!canManage) { denied(); return; }
    dispatch(openConfirmDialog({
      title: 'Delete project request',
      message: `Delete "${request.projectTitle}" from ${request.fullName}? This can't be undone.`,
      isDangerous: true,
      onConfirm: async () => {
        try {
          await projectRequestService.deleteProjectRequest(request.id);
          setRequests((prev) => prev.filter((r) => r.id !== request.id));
          dispatch(addNotification({ type: 'success', message: 'Request deleted' }));
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: `Couldn't delete the request: ${err.message}` }));
        }
      },
    }));
  };

  const menuItems = (r) => [
    { label: 'Open request', icon: Eye, onClick: () => navigate(`/admin/project-requests/${r.id}`) },
    { label: 'Email client', icon: Mail, onClick: () => { window.location.href = `mailto:${r.email}`; } },
    r.status !== 'approved' && { label: 'Approve', icon: Check, onClick: () => startReview(r, 'approved'), disabled: !canManage, reason: NO_ACCESS },
    r.status !== 'rejected' && { label: 'Reject', icon: X, onClick: () => startReview(r, 'rejected'), disabled: !canManage, reason: NO_ACCESS },
    { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(r), disabled: !canManage, reason: NO_ACCESS },
  ];

  const decided = stats.approved + stats.rejected;
  const oldest = stats.oldestPending;

  return (
    <AdminLayout>
      <PageIntro>
        <div className="max-w-[1480px] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pt-1 pb-6">
          <div>
            <h1 className="text-[32px] sm:text-[40px] leading-[1.1] font-medium text-gray-900 tracking-[-0.02em]">Project requests</h1>
            <p className="mt-2 text-sm text-gray-500">Requests sent from the website's Start a project form.</p>
          </div>
        </div>
      </PageIntro>

      <div className="max-w-[1480px] space-y-5 pb-8">
        {/* Summary */}
        {!loading && !error && requests.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <section className="rounded-3xl bg-[#004fa2] p-6 text-white flex flex-col justify-between min-h-[176px]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-white/70">Waiting for review</p>
                  <p className="mt-1 text-5xl font-medium tabular-nums tracking-tight">{stats.pending}</p>
                </div>
                <span className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"><Clock size={18} aria-hidden="true" /></span>
              </div>
              {oldest ? (
                <Link
                  to={`/admin/project-requests/${oldest.id}`}
                  className="mt-4 inline-flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm hover:bg-white/15 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 transition-colors"
                >
                  <span className="min-w-0 truncate">Oldest: <span className="font-medium">{oldest.projectTitle}</span> · {ageText(oldest.createdAt)}</span>
                  <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
                </Link>
              ) : (
                <p className="mt-4 text-sm text-white/70">Nothing to review. All caught up.</p>
              )}
            </section>

            <Card className="hidden md:block">
              <CardHeader title="Decisions" subtitle={`${decided} of ${stats.total} reviewed`} icon={Scale} />
              <div className="flex h-2.5 overflow-hidden rounded-full bg-gray-100" aria-hidden="true">
                <div className="bg-emerald-500" style={{ width: `${stats.total ? (stats.approved / stats.total) * 100 : 0}%` }} />
                <div className="bg-red-400" style={{ width: `${stats.total ? (stats.rejected / stats.total) * 100 : 0}%` }} />
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
                {[['Approved', stats.approved, 'bg-emerald-500'], ['Rejected', stats.rejected, 'bg-red-400'], ['Pending', stats.pending, 'bg-gray-200']].map(([label, n, dot]) => (
                  <div key={label}>
                    <dt className="flex items-center gap-1.5 text-gray-500"><span className={`w-2 h-2 rounded-full ${dot}`} aria-hidden="true" />{label}</dt>
                    <dd className="mt-1 text-xl font-medium text-gray-900 tabular-nums">{n}</dd>
                  </div>
                ))}
              </dl>
            </Card>

            <Card className="hidden md:block">
              <CardHeader title="By package" subtitle="Click one to filter" icon={Layers} />
              <ul className="space-y-2.5">
                {Object.entries(PACKAGE).map(([key, p]) => {
                  const n = stats.packages[key] || 0;
                  const Icon = p.icon;
                  const active = pkg === key;
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() => { setPkg(active ? 'all' : key); setPage(1); }}
                        aria-pressed={active}
                        className={`w-full flex items-center gap-3 rounded-xl px-2 py-1.5 -mx-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors ${active ? 'bg-[#004fa2]/5' : 'hover:bg-gray-50'}`}
                      >
                        <Icon size={15} className={active ? 'text-[#004fa2]' : 'text-gray-400'} aria-hidden="true" />
                        <span className="w-20 text-left text-gray-700">{p.label}</span>
                        <span className="flex-1 h-1.5 rounded-full bg-gray-100 overflow-hidden" aria-hidden="true">
                          <span className="block h-full rounded-full bg-[#004fa2]" style={{ width: `${stats.total ? (n / stats.total) * 100 : 0}%` }} />
                        </span>
                        <span className="w-8 text-right tabular-nums font-medium text-gray-900">{n}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        )}

        {/* Table */}
        <Card className="!p-0 overflow-hidden">
          <div className="flex flex-col xl:flex-row xl:items-center gap-3 p-5 border-b border-gray-100">
            <Tabs
              label="Filter by status"
              value={status}
              onChange={(v) => { setStatus(v); setPage(1); }}
              items={[
                { value: 'all', label: 'All', count: stats.total },
                { value: 'pending', label: 'Pending', count: stats.pending },
                { value: 'approved', label: 'Approved', count: stats.approved },
                { value: 'rejected', label: 'Rejected', count: stats.rejected },
              ]}
            />
            <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
              <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, email, project…" />
              <Select
                label="Package"
                value={pkg}
                onChange={(v) => { setPkg(v); setPage(1); }}
                options={[{ value: 'all', label: 'All packages' }, ...Object.entries(PACKAGE).map(([value, p]) => ({ value, label: p.label }))]}
              />
              {filtersOn && (
                <button type="button" onClick={resetFilters} className="rounded-full px-3 py-2.5 text-sm text-[#004fa2] hover:bg-[#004fa2]/5 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                  Clear
                </button>
              )}
            </div>
          </div>

          <DataState
            loading={loading}
            error={error}
            isEmpty={rows.length === 0}
            onRetry={load}
            skeleton={<div className="p-5"><SkeletonTable /></div>}
            empty={requests.length > 0
              ? { message: 'No requests match these filters.', actionLabel: 'Clear filters', onAction: resetFilters }
              : { message: 'No project requests yet. Requests from the website will appear here.' }}
          >
            {/* Desktop */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-400">
                    <th className="px-5 py-3 font-medium">Client</th>
                    <th className="px-5 py-3 font-medium">Project</th>
                    <th className="px-5 py-3 font-medium">Package</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Submitted</th>
                    <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-t border-gray-100 hover:bg-gray-50/70 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar name={r.fullName} />
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900 truncate max-w-[220px]">{r.fullName}</p>
                            <p className="text-xs text-gray-500 truncate max-w-[220px]">{r.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <Link to={`/admin/project-requests/${r.id}`} className="font-medium text-gray-900 hover:text-[#004fa2] outline-none focus-visible:underline line-clamp-1 max-w-[320px]">
                          {r.projectTitle}
                        </Link>
                        <p className="text-xs text-gray-500">{pretty(r.projectType) || '—'}{r.company ? ` · ${r.company}` : ''}</p>
                      </td>
                      <td className="px-5 py-4"><PackagePill packageType={r.packageType} /></td>
                      <td className="px-5 py-4"><RequestStatusPill status={r.status} /></td>
                      <td className="px-5 py-4 whitespace-nowrap text-gray-600">{submittedText(r.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {r.status === 'pending' && canManage && (
                            <button
                              type="button"
                              onClick={() => startReview(r, 'approved')}
                              className="rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-[#004fa2]/30 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors"
                            >
                              Approve
                            </button>
                          )}
                          <ActionsMenu items={menuItems(r)} label={`Actions for ${r.projectTitle}`} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / tablet */}
            <ul className="lg:hidden divide-y divide-gray-100">
              {rows.map((r) => (
                <li key={r.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar name={r.fullName} />
                    <div className="min-w-0 flex-1">
                      <Link to={`/admin/project-requests/${r.id}`} className="block font-medium text-gray-900 truncate">{r.projectTitle}</Link>
                      <p className="text-xs text-gray-500 truncate">{r.fullName} · {r.email}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        <RequestStatusPill status={r.status} />
                        <PackagePill packageType={r.packageType} />
                        <span className="text-xs text-gray-400">{submittedText(r.createdAt)}</span>
                      </div>
                    </div>
                    <ActionsMenu items={menuItems(r)} label={`Actions for ${r.projectTitle}`} />
                  </div>
                </li>
              ))}
            </ul>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 text-sm">
              <p className="text-gray-500">
                {(current - 1) * PER_PAGE + 1}–{Math.min(current * PER_PAGE, filtered.length)} of {filtered.length}
              </p>
              {totalPages > 1 && (
                <div className="flex items-center gap-1">
                  <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)} className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                    <ChevronLeft size={17} aria-hidden="true" />
                  </button>
                  <span className="px-2 text-gray-600 tabular-nums">Page {current} of {totalPages}</span>
                  <button type="button" aria-label="Next page" disabled={current === totalPages} onClick={() => setPage(current + 1)} className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </DataState>
        </Card>

      </div>

      {review && (
        <ReviewDialog
          request={review.request}
          decision={review.decision}
          saving={saving}
          onCancel={() => setReview(null)}
          onConfirm={confirmReview}
        />
      )}
    </AdminLayout>
  );
};

export default ProjectRequestsManagementPage;
