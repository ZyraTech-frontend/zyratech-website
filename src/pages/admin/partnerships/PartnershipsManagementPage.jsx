/**
 * Partnership applications (admin) - C-073 redesign in the dashboard style.
 * Approving an application also adds the organisation to the public Partners list (API), so
 * Approve is only offered while an application isn't approved yet (no duplicates).
 * An application opens on its own page (PartnershipDetailsPage, C-145).
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Check, Eye, LayoutGrid, List, Mail, RefreshCw, Trash2, User, X,
} from 'lucide-react';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import partnersService from '../../../services/partnersService';
import { DataState, SkeletonCards } from '../../../components/states';
import PartnerLogo, { nameOf } from '../../../components/admin/partnerships/PartnerLogo';
import {
  ActionsMenu, Button, PageHeader, Pager, Pill, SearchInput, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { APPLICATION_STATUS, ORG_TYPES, countryText } from '../../../components/admin/inbox/inboxConfig';
import { timeAgo } from '../../../utils/activityLogView';
import usePageCache from '../../../hooks/usePageCache';
import useKeptState from '../../../hooks/useKeptState';

const NONE = []; // one empty list, so nothing recalculates for no reason

const NO_ACCESS = 'You need the Partnerships permission';

const PartnershipsManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userPermissions, userRole } = useAuth();
  const canManage = userRole === 'super_admin' || (userPermissions?.includes('partnerships') ?? false);

  const { data: apps = NONE, setData: setApps, loading, refreshing, error, reload: load } = usePageCache('partnerships', async () => (await partnersService.getAdminPartnerships({ limit: 100 })).data || []);
  const [search, setSearch] = useKeptState('search', '');
  const [status, setStatus] = useKeptState('status', 'all');
  const [view, setView] = useKeptState('view', 'grid');
  const [page, setPage] = useKeptState('page', 1);


  const stats = useMemo(() => ({
    total: apps.length,
    pending: apps.filter((a) => a.status === 'pending').length,
    approved: apps.filter((a) => a.status === 'approved').length,
    rejected: apps.filter((a) => a.status === 'rejected').length,
  }), [apps]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps
      .filter((a) => status === 'all' || a.status === status)
      .filter((a) => !q || [a.organizationName, a.name, a.contactName, a.email, a.partnershipType, a.country].some((v) => String(v || '').toLowerCase().includes(q)))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [apps, search, status]);

  const perPage = view === 'grid' ? 12 : 15;
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * perPage, current * perPage);
  const filtersOn = search || status !== 'all';
  const reset = () => { setSearch(''); setStatus('all'); setPage(1); };
  const denied = () => dispatch(addNotification({ type: 'error', title: 'Permission required', message: 'You do not have permission to manage partnerships.', duration: 6000 }));

  const decide = async (app, next) => {
    if (!canManage) { denied(); return; }
    try {
      await partnersService.updatePartnershipStatus(app.id, next);
      const reviewedAt = new Date().toISOString();
      setApps((prev) => prev.map((a) => (a.id === app.id ? { ...a, status: next, reviewedAt } : a)));
      dispatch(addNotification({
        type: 'success',
        message: next === 'approved' ? `${nameOf(app)} approved and added to the website's partners` : `${nameOf(app)} rejected`,
      }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err.userMessage || "Couldn't update the application" }));
    }
  };

  const remove = (app) => {
    if (!canManage) { denied(); return; }
    dispatch(openConfirmDialog({
      title: 'Delete application',
      message: `Delete the application from ${nameOf(app)}? This can't be undone.${app.status === 'approved' ? ' The partner already on the website stays.' : ''}`,
      isDangerous: true,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        try {
          await partnersService.deletePartnership(app.id);
          setApps((prev) => prev.filter((a) => a.id !== app.id));
          dispatch(addNotification({ type: 'success', message: 'Application deleted' }));
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: err.userMessage || "Couldn't delete the application" }));
        }
      },
    }));
  };

  const openApp = (a) => navigate(`/admin/partnerships/${a.id}`);
  const menu = (a) => [
    { label: 'Open application', icon: Eye, onClick: () => openApp(a) },
    { label: 'Email contact', icon: Mail, onClick: () => { window.location.href = `mailto:${a.email}`; } },
    a.status !== 'approved' && { label: 'Approve', icon: Check, onClick: () => decide(a, 'approved'), disabled: !canManage, reason: NO_ACCESS },
    a.status === 'pending' && { label: 'Reject', icon: X, onClick: () => decide(a, 'rejected'), disabled: !canManage, reason: NO_ACCESS },
    { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(a), disabled: !canManage, reason: NO_ACCESS },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Partnership applications"
        subtitle="Organisations that applied to partner with Zyra. Approving adds them to the website's partners."
        actions={<Button icon={RefreshCw} onClick={load} loading={refreshing}>Refresh</Button>}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && apps.length > 0 && (
          <StatRow items={[
            { label: 'To review', value: stats.pending, sub: stats.pending ? 'Waiting for a decision' : 'All caught up', onClick: () => { setStatus(status === 'pending' ? 'all' : 'pending'); setPage(1); } },
            { label: 'Approved', value: stats.approved, sub: 'Shown on the website', onClick: () => { setStatus(status === 'approved' ? 'all' : 'approved'); setPage(1); }, active: status === 'approved' },
            { label: 'Rejected', value: stats.rejected, onClick: () => { setStatus(status === 'rejected' ? 'all' : 'rejected'); setPage(1); }, active: status === 'rejected' },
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
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search organisation, contact, type…" />
            <div className="inline-flex rounded-full bg-gray-100 p-1" role="group" aria-label="Layout">
              {[['grid', LayoutGrid, 'Grid view'], ['list', List, 'List view']].map(([key, Icon, label]) => (
                <button key={key} type="button" aria-label={label} aria-pressed={view === key} onClick={() => { setView(key); setPage(1); }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 ${view === key ? 'bg-white text-gray-900 shadow-[0_1px_2px_rgba(16,24,40,0.08)]' : 'text-gray-500 hover:text-gray-800'}`}>
                  <Icon size={16} aria-hidden="true" />
                </button>
              ))}
            </div>
            {filtersOn && <Button variant="ghost" onClick={reset} className="px-3">Clear</Button>}
          </div>
        </Toolbar>

        <DataState
          loading={loading}
          error={error}
          isEmpty={rows.length === 0}
          onRetry={load}
          skeleton={<SkeletonCards count={6} columns="sm:grid-cols-2 xl:grid-cols-3" />}
          empty={apps.length > 0
            ? { message: 'No applications match these filters.', actionLabel: 'Clear filters', onAction: reset }
            : { message: 'No partnership applications yet. Applications from the website will appear here.' }}
        >
          {view === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {rows.map((a) => (
                <article key={a.id} className="flex flex-col rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] transition-shadow">
                  <div className="flex items-start gap-3">
                    <PartnerLogo p={a} />
                    <div className="min-w-0 flex-1">
                      <button type="button" onClick={() => openApp(a)} className="block text-left font-medium text-gray-900 truncate max-w-full hover:text-[#004fa2] outline-none focus-visible:underline">{nameOf(a)}</button>
                      <p className="text-xs text-gray-500 truncate">{ORG_TYPES[a.organizationType] || a.organizationType || 'Organisation'}{countryText(a.country) ? ` · ${countryText(a.country)}` : ''}</p>
                    </div>
                    <div className="-mr-2 -mt-1"><ActionsMenu items={menu(a)} label={`Actions for ${nameOf(a)}`} /></div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Pill config={APPLICATION_STATUS[a.status] || APPLICATION_STATUS.pending} />
                    {a.partnershipType && <span className="rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-600">{a.partnershipType}</span>}
                  </div>
                  {a.message && <p className="mt-3 text-sm text-gray-500 line-clamp-2">{a.message}</p>}
                  <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-gray-100 mt-4 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1.5 min-w-0"><User size={13} aria-hidden="true" /><span className="truncate">{a.contactName || '—'}</span></span>
                    <span className="shrink-0">{timeAgo(a.createdAt)}</span>
                  </div>
                  {a.status === 'pending' && canManage && (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Button variant="danger" icon={X} onClick={() => decide(a, 'rejected')} className="px-3">Reject</Button>
                      <Button variant="primary" icon={Check} onClick={() => decide(a, 'approved')} className="px-3">Approve</Button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <section className="bg-white rounded-3xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-400">
                      <th className="px-5 py-3 font-medium">Organisation</th>
                      <th className="px-5 py-3 font-medium">Partnership</th>
                      <th className="px-5 py-3 font-medium">Contact</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium">Received</th>
                      <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((a) => (
                      <tr key={a.id} className="border-t border-gray-100 hover:bg-gray-50/70">
                        <td className="px-5 py-3">
                          <button type="button" onClick={() => openApp(a)} className="flex items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 rounded-xl">
                            <PartnerLogo p={a} />
                            <span className="min-w-0">
                              <span className="block font-medium text-gray-900 truncate max-w-[240px]">{nameOf(a)}</span>
                              <span className="block text-xs text-gray-500">{ORG_TYPES[a.organizationType] || a.organizationType || '—'}</span>
                            </span>
                          </button>
                        </td>
                        <td className="px-5 py-3 text-gray-700">{a.partnershipType || '—'}</td>
                        <td className="px-5 py-3">
                          <p className="text-gray-900">{a.contactName || '—'}</p>
                          <p className="text-xs text-gray-500">{a.email}</p>
                        </td>
                        <td className="px-5 py-3"><Pill config={APPLICATION_STATUS[a.status] || APPLICATION_STATUS.pending} /></td>
                        <td className="px-5 py-3 text-gray-600 whitespace-nowrap">{timeAgo(a.createdAt)}</td>
                        <td className="px-5 py-3"><div className="flex justify-end"><ActionsMenu items={menu(a)} label={`Actions for ${nameOf(a)}`} /></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          <div className="mt-5"><Pager page={current} total={filtered.length} perPage={perPage} onPage={setPage} /></div>
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default PartnershipsManagementPage;
