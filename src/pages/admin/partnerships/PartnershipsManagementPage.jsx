/**
 * Partnership applications (admin) - C-073 redesign in the dashboard style.
 * Approving an application also adds the organisation to the public Partners list (API), so
 * Approve is only offered while an application isn't approved yet (no duplicates).
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Building2, CalendarClock, Check, Eye, Globe, LayoutGrid, List, Mail, MapPin, Phone, RefreshCw, Sparkles, Trash2, User, X,
} from 'lucide-react';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import partnersService from '../../../services/partnersService';
import { DataState, SkeletonCards } from '../../../components/states';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
import {
  ActionsMenu, Avatar, Button, Dialog, Field, PageHeader, Pager, Pill, SearchInput, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { APPLICATION_STATUS, ORG_TYPES, TIMELINES, countryText } from '../../../components/admin/inbox/inboxConfig';
import { timeAgo } from '../../../utils/activityLogView';

const NO_ACCESS = 'You need the Partnerships permission';
const when = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const nameOf = (p) => p.organizationName || p.name || 'Unnamed organisation';
const href = (url) => (url && !/^https?:\/\//i.test(url) ? `https://${url}` : url);

const Logo = ({ p, size = 'md' }) => {
  const [broken, setBroken] = useState(false);
  const s = size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';
  if (p.logo && !broken) {
    return (
      <span className={`${s} shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200`}>
        <img src={p.logo} alt="" className="h-full w-full object-cover" onError={() => setBroken(true)} />
      </span>
    );
  }
  return <span className={`${s} shrink-0 rounded-2xl`}><Avatar name={nameOf(p)} size={size === 'lg' ? 'lg' : 'md'} /></span>;
};

const PartnershipsManagementPage = () => {
  const dispatch = useDispatch();
  const { userPermissions, userRole } = useAuth();
  const canManage = userRole === 'super_admin' || (userPermissions?.includes('partnerships') ?? false);

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [view, setView] = useState('grid');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await partnersService.getAdminPartnerships({ limit: 100 });
      setApps(response.data || []);
    } catch (err) {
      setError(err);
      setApps([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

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
    setSaving(next);
    try {
      await partnersService.updatePartnershipStatus(app.id, next, note);
      const reviewedAt = new Date().toISOString();
      setApps((prev) => prev.map((a) => (a.id === app.id ? { ...a, status: next, reviewNotes: note || a.reviewNotes, reviewedAt } : a)));
      setOpen((prev) => (prev && prev.id === app.id ? { ...prev, status: next, reviewNotes: note || prev.reviewNotes, reviewedAt } : prev));
      setNote('');
      dispatch(addNotification({
        type: 'success',
        message: next === 'approved' ? `${nameOf(app)} approved and added to the website's partners` : `${nameOf(app)} rejected`,
      }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: err.userMessage || "Couldn't update the application" }));
    } finally {
      setSaving(null);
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
          setOpen(null);
          dispatch(addNotification({ type: 'success', message: 'Application deleted' }));
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: err.userMessage || "Couldn't delete the application" }));
        }
      },
    }));
  };

  const openApp = (a) => { setNote(''); setOpen(a); };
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
        actions={<Button icon={RefreshCw} onClick={load} loading={loading}>Refresh</Button>}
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
                    <Logo p={a} />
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
                            <Logo p={a} />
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

      <Dialog open={!!open} onClose={() => setOpen(null)} labelledBy="application-title" size="lg">
        {open && (
          <>
            <div className="px-6 pt-7 pb-5 border-b border-gray-100">
              <div className="flex items-center gap-4 pr-10">
                <Logo p={open} size="lg" />
                <div className="min-w-0">
                  <h2 id="application-title" className="text-xl font-medium text-gray-900 truncate">{nameOf(open)}</h2>
                  <p className="text-sm text-gray-500">{open.partnershipType || 'Partnership'} · applied {when(open.createdAt)}</p>
                  <div className="mt-2"><Pill config={APPLICATION_STATUS[open.status] || APPLICATION_STATUS.pending} /></div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <section>
                <h3 className="text-sm font-medium text-gray-900">Organisation</h3>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  <Field icon={Building2} label="Type">{ORG_TYPES[open.organizationType] || open.organizationType}</Field>
                  <Field icon={MapPin} label="Country">{countryText(open.country)}</Field>
                  <Field icon={Globe} label="Website">
                    {open.website ? <a href={href(open.website)} target="_blank" rel="noopener noreferrer" className="text-[#004fa2] hover:underline break-all">{open.website}</a> : 'Not given'}
                  </Field>
                </div>
              </section>

              <section className="rounded-2xl bg-gray-50 p-4">
                <h3 className="text-sm font-medium text-gray-900">Contact person</h3>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  <Field icon={User} label="Name">{open.contactName}{open.position ? <span className="font-normal text-gray-500"> · {open.position}</span> : null}</Field>
                  <Field icon={Mail} label="Email"><a href={`mailto:${open.email}`} className="text-[#004fa2] hover:underline break-all">{open.email}</a></Field>
                  <Field icon={Phone} label="Phone">{open.phone ? <a href={`tel:${open.phone}`} className="hover:text-[#004fa2]">{open.phone}</a> : 'Not given'}</Field>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-medium text-gray-900">What they want</h3>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  <Field icon={Sparkles} label="Partnership type">{open.partnershipType}</Field>
                  <Field icon={CalendarClock} label="Timeline">{TIMELINES[open.timeline] || open.timeline || 'Not given'}</Field>
                </div>
                {open.interests?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {open.interests.map((i) => <span key={i} className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-700">{i}</span>)}
                  </div>
                )}
                {open.message && <p className="mt-4 whitespace-pre-line break-words rounded-2xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">{open.message}</p>}
              </section>

              {open.reviewNotes && (
                <p className="rounded-2xl bg-gray-50 p-4 text-sm text-gray-700"><span className="text-gray-500">Review note{open.reviewedAt ? ` (${when(open.reviewedAt)})` : ''}: </span>{open.reviewNotes}</p>
              )}

              {open.status !== 'approved' && canManage && (
                <label className="block">
                  <span className="text-sm font-medium text-gray-700">Note for the team</span>
                  <span className="text-xs text-gray-400"> · optional</span>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500}
                    className="mt-2 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15" />
                </label>
              )}

              <ActivityPanel entity="PartnershipApplication" entityId={open.id} />
            </div>

            <div className="sticky bottom-0 flex flex-col-reverse sm:flex-row gap-2 border-t border-gray-100 bg-white p-5 sm:justify-between rounded-b-[28px]">
              <Button variant="danger" icon={Trash2} onClick={() => remove(open)} disabled={!canManage} title={!canManage ? NO_ACCESS : undefined}>Delete</Button>
              <div className="flex flex-col-reverse sm:flex-row gap-2">
                {open.status === 'pending' && <Button variant="danger" icon={X} loading={saving === 'rejected'} onClick={() => decide(open, 'rejected')} disabled={!canManage || !!saving}>Reject</Button>}
                {open.status !== 'approved'
                  ? <Button variant="primary" icon={Check} loading={saving === 'approved'} onClick={() => decide(open, 'approved')} disabled={!canManage || !!saving}>Approve and add to website</Button>
                  : <p className="self-center text-sm text-gray-500">Approved{open.reviewedAt ? ` ${when(open.reviewedAt)}` : ''} · on the website</p>}
              </div>
            </div>
          </>
        )}
      </Dialog>
    </AdminLayout>
  );
};

export default PartnershipsManagementPage;
