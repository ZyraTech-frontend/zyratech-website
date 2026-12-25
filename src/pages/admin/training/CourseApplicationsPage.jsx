/**
 * Course applications (admin) - C-085 redesign in the dashboard style.
 * Loads GET /admin/enrollments page by page (the API allows 100 a page) so the numbers on top are
 * for every application, not just the page on screen. The date is the API's `submittedAt`.
 * Reads ?course=<title> and ?status=<pending|approved|rejected> so other screens can link here.
 * Assignment (D-023) stays super-admin only. Five states: loading, empty, error, populated, offline.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { CheckCircle2, Eye, Mail, XCircle } from 'lucide-react';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import useAdminAccess from '../../../hooks/useAdminAccess';
import api from '../../../services/api';
import trainingApplicationService from '../../../services/trainingApplicationService';
import AssignedTo from '../../../components/admin/assignment/AssignedTo';
import BulkAssignBar from '../../../components/admin/assignment/BulkAssignBar';
import RejectApplicationDialog from '../../../components/admin/training/RejectApplicationDialog';
import { DataState, SkeletonTable } from '../../../components/states';
import {
  ActionsMenu, Avatar, Button, PageHeader, Pager, Pill, SearchInput, Select, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { APP_STATUS, PAYMENT_STATUS, appStats, approveBlock, matchesApplication, normalizeEnrollment } from '../../../utils/trainingAdmin';
import { timeAgo } from '../../../utils/activityLogView';

const PER_PAGE = 15;
const PAGE_SIZE = 100;
const MAX_PAGES = 10;
const NO_ACCESS = 'You need the Course applications permission';

const CourseApplicationsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { userPermissions, userRole } = useAuth();
  const { isSuper } = useAdminAccess();
  const canManage = userRole === 'super_admin' || (userPermissions || []).includes('enrollments');

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(['pending', 'approved', 'rejected'].includes(params.get('status')) ? params.get('status') : 'all');
  const [course, setCourse] = useState(params.get('course') || 'all');
  const [search, setSearch] = useState('');
  const [assigned, setAssigned] = useState('all');
  const [paid, setPaid] = useState('all');
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState([]);
  const [rejecting, setRejecting] = useState(null);
  const [paymentInfo, setPaymentInfo] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const all = [];
      for (let p = 1; p <= MAX_PAGES; p += 1) {
        const res = await api.get('/admin/enrollments', { params: { page: p, limit: PAGE_SIZE } });
        const body = res.data?.data || {};
        const list = Array.isArray(body.data) ? body.data : (Array.isArray(body) ? body : []);
        all.push(...list);
        if (p >= (body.pagination?.totalPages || 1)) break;
      }
      setApps(all.map(normalizeEnrollment));
      setPicked([]);
    } catch (e) {
      setError({ message: e?.response?.data?.message || e?.message || 'Could not load applications.', code: e?.response?.data?.requestId });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const denied = () => dispatch(addNotification({ type: 'error', title: 'Permission required', message: 'You do not have permission to manage course applications.' }));

  const stats = useMemo(() => appStats(apps), [apps]);
  const courseTitles = useMemo(() => [...new Set(apps.map((a) => a.courseTitle))].sort((a, b) => a.localeCompare(b)), [apps]);

  const rows = useMemo(() => apps.filter((a) => (
    (status === 'all' || a.status === status)
    && (course === 'all' || a.courseTitle === course)
    && (assigned === 'all' || !a.assignedToId)
    && (paid === 'all' || a.paymentStatus === paid)
    && matchesApplication(a, search)
  )), [apps, status, course, assigned, paid, search]);

  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const pageRows = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const filtered = search || status !== 'all' || course !== 'all' || assigned !== 'all' || paid !== 'all';
  const reset = () => { setSearch(''); setStatus('all'); setCourse('all'); setAssigned('all'); setPaid('all'); setPage(1); setPicked([]); };

  const approve = (a) => {
    if (!canManage) { denied(); return; }
    dispatch(openConfirmDialog({
      title: 'Approve application',
      message: `Approve ${a.name}'s application for ${a.courseTitle}?`,
      confirmLabel: 'Approve',
      onConfirm: async () => {
        try {
          await trainingApplicationService.updateApplicationStatus(a.id, 'approved');
          dispatch(addNotification({ type: 'success', message: 'Application approved' }));
          await load();
        } catch (e) {
          dispatch(addNotification({ type: 'error', message: e?.userMessage || 'Could not approve this application' }));
        }
      },
    }));
  };

  const startReject = async (a) => {
    if (!canManage) { denied(); return; }
    try {
      const info = await trainingApplicationService.checkPaymentStatus(a.id);
      setPaymentInfo(info);
      setRejecting(a);
    } catch {
      dispatch(addNotification({ type: 'error', message: 'Could not check the payment. Please try again.' }));
    }
  };

  const confirmReject = async (refund, reviewNotes) => {
    try {
      await trainingApplicationService.rejectApplication(rejecting.id, { reviewNotes, refundReference: refund ? paymentInfo?.payment?.reference : null });
      dispatch(addNotification({ type: 'success', message: refund ? 'Application rejected and payment refunded' : 'Application rejected' }));
      setRejecting(null);
      setPaymentInfo(null);
      await load();
    } catch (e) {
      if (e?.refunded) setPaymentInfo({ hasPaid: false, payment: null });
      throw e; // shown in the box, which stays open
    }
  };

  const menu = (a) => [
    { label: 'Open application', icon: Eye, onClick: () => navigate(`/admin/training/applications/${a.id}`) },
    a.status === 'pending' && { label: 'Approve', icon: CheckCircle2, onClick: () => approve(a), disabled: !canManage || !!approveBlock(a), reason: !canManage ? NO_ACCESS : approveBlock(a) || undefined },
    a.status === 'pending' && { label: 'Reject', icon: XCircle, danger: true, onClick: () => startReject(a), disabled: !canManage, reason: !canManage ? NO_ACCESS : undefined },
    a.email && { label: 'Email applicant', icon: Mail, onClick: () => { window.location.href = `mailto:${a.email}`; } },
  ].filter(Boolean);

  const allPicked = pageRows.length > 0 && pageRows.every((a) => picked.includes(a.id));
  const showStats = !loading && !error && apps.length > 0;

  return (
    <AdminLayout>
      <PageHeader title="Course applications" subtitle="People who applied for a training course. Review each one, approve or reject." />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {showStats && (
          <StatRow items={[
            { label: 'Applications', value: stats.total, sub: `${courseTitles.length} course${courseTitles.length === 1 ? '' : 's'}`, onClick: reset },
            { label: 'To review', value: stats.pending, sub: stats.pending ? 'Waiting for a decision' : 'All caught up', onClick: () => { setStatus('pending'); setPage(1); }, active: status === 'pending' },
            { label: 'Approved', value: stats.approved, onClick: () => { setStatus('approved'); setPage(1); }, active: status === 'approved' },
            { label: 'Rejected', value: stats.rejected, onClick: () => { setStatus('rejected'); setPage(1); }, active: status === 'rejected' },
          ]} />
        )}

        <Toolbar>
          <Tabs
            label="Filter by status"
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            items={[
              { value: 'all', label: 'All', count: stats.total },
              { value: 'pending', label: 'To review', count: stats.pending },
              { value: 'approved', label: 'Approved', count: stats.approved },
              { value: 'rejected', label: 'Rejected', count: stats.rejected },
            ]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, email, course…" />
            <Select label="Course" value={course} onChange={(v) => { setCourse(v); setPage(1); }} options={[{ value: 'all', label: 'All courses' }, ...courseTitles.map((t) => ({ value: t, label: t }))]} />
            <Select label="Payment" value={paid} onChange={(v) => { setPaid(v); setPage(1); }} options={[{ value: 'all', label: 'Any payment' }, ...Object.entries(PAYMENT_STATUS).map(([value, p]) => ({ value, label: p.label }))]} />
            {isSuper && (
              <Select label="Assignment" value={assigned} onChange={(v) => { setAssigned(v); setPage(1); setPicked([]); }} options={[{ value: 'all', label: 'Anyone' }, { value: 'unassigned', label: `Unassigned (${stats.unassigned})` }]} />
            )}
            {filtered && <Button variant="ghost" className="px-3" onClick={reset}>Clear</Button>}
          </div>
        </Toolbar>

        {isSuper && picked.length > 0 && (
          <BulkAssignBar
            kind="course"
            selectedIds={picked}
            onClear={() => setPicked([])}
            onDone={(text, isError) => {
              dispatch(addNotification({ type: isError ? 'error' : 'success', message: text }));
              if (!isError) { setPicked([]); load(); }
            }}
          />
        )}

        <DataState
          loading={loading}
          error={error}
          isEmpty={rows.length === 0}
          onRetry={load}
          skeleton={<SkeletonTable />}
          empty={apps.length > 0
            ? { message: 'No applications match these filters.', actionLabel: 'Clear filters', onAction: reset }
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
                          onChange={(e) => setPicked(e.target.checked ? [...new Set([...picked, ...pageRows.map((a) => a.id)])] : picked.filter((id) => !pageRows.some((a) => a.id === id)))}
                          className="h-4 w-4 rounded border-gray-300 text-[#004fa2] focus:ring-[#004fa2]/30"
                        />
                      </th>
                    )}
                    <th className="px-5 py-3 font-medium">Applicant</th>
                    <th className="px-5 py-3 font-medium">Course</th>
                    {isSuper && <th className="px-5 py-3 font-medium">Assigned to</th>}
                    <th className="px-5 py-3 font-medium">Applied</th>
                    <th className="px-5 py-3 font-medium">Payment</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((a) => (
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
                        <Link to={`/admin/training/applications/${a.id}`} className="flex items-center gap-3 min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 rounded-xl">
                          <Avatar name={a.name} />
                          <span className="min-w-0">
                            <span className="block font-medium text-gray-900 truncate max-w-[240px]">{a.name}</span>
                            <span className="block text-xs text-gray-500 truncate max-w-[240px]">{a.email}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-gray-900 truncate max-w-[260px]">{a.courseTitle}</p>
                        {a.learningMode && <p className="text-xs text-gray-500 capitalize">{String(a.learningMode).replace(/[-_]/g, ' ')}</p>}
                      </td>
                      {isSuper && <td className="px-5 py-3.5"><AssignedTo name={a.assignedToName} avatar={a.assignedToAvatar} size={22} /></td>}
                      <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap" title={a.appliedAt ? new Date(a.appliedAt).toLocaleString('en-GB') : undefined}>{timeAgo(a.appliedAt)}</td>
                      <td className="px-5 py-3.5">{PAYMENT_STATUS[a.paymentStatus] ? <Pill config={PAYMENT_STATUS[a.paymentStatus]} /> : a.paymentStatus === null && <span className="text-gray-400">No online price</span>}</td>
                      <td className="px-5 py-3.5"><Pill config={APP_STATUS[a.status] || APP_STATUS.pending} /></td>
                      <td className="px-5 py-3.5"><div className="flex justify-end"><ActionsMenu items={menu(a)} label={`Actions for ${a.name}`} /></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="lg:hidden divide-y divide-gray-100">
              {pageRows.map((a) => (
                <li key={a.id} className="flex items-start gap-3 p-4">
                  <Avatar name={a.name} />
                  <Link to={`/admin/training/applications/${a.id}`} className="min-w-0 flex-1">
                    <span className="block font-medium text-gray-900 truncate">{a.name}</span>
                    <span className="block text-xs text-gray-500 truncate">{a.courseTitle}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      <Pill config={APP_STATUS[a.status] || APP_STATUS.pending} />
                      {PAYMENT_STATUS[a.paymentStatus] && <Pill config={PAYMENT_STATUS[a.paymentStatus]} />}
                      <span className="text-xs text-gray-400">{timeAgo(a.appliedAt)}</span>
                    </span>
                  </Link>
                  <ActionsMenu items={menu(a)} label={`Actions for ${a.name}`} />
                </li>
              ))}
            </ul>

            <div className="border-t border-gray-100 px-5 py-4">
              <Pager page={current} total={rows.length} perPage={PER_PAGE} onPage={setPage} />
            </div>
          </section>
        </DataState>
      </div>

      <RejectApplicationDialog
        isOpen={!!rejecting}
        onClose={() => { setRejecting(null); setPaymentInfo(null); }}
        onConfirm={confirmReject}
        paymentInfo={paymentInfo}
        applicantName={rejecting?.name}
        canRefund={userRole === 'super_admin' || (userPermissions || []).includes('transactions')}
      />
    </AdminLayout>
  );
};

export default CourseApplicationsPage;
