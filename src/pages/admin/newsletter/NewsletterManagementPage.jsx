/**
 * Newsletter (admin) - C-082 redesign in the dashboard style.
 * Loads every subscriber (pages of 100) so counts, search and export cover everyone.
 * Permission: the API checks `content` (Media) on every newsletter route; the old page checked a
 * `newsletter` key that doesn't exist, so admins with the right access were told they had none.
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { Copy, Download, MailCheck, MailX, PenSquare, Send } from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import newsletterService from '../../../services/newsletterService';
import { getAllEmailTemplates } from '../../../services/emailService';
import ComposeDialog from '../../../components/admin/newsletter/ComposeDialog';
import { DataState, SkeletonTable } from '../../../components/states';
import {
  ActionsMenu, Avatar, Button, PageHeader, Pager, Pill, SearchInput, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import {
  CAMPAIGN_STATUS, SUBSCRIBER_STATUS, matchesSubscriber, subscriberStats, subscribersCsv,
} from '../../../utils/newsletterView';
import { timeAgo } from '../../../utils/activityLogView';

const PER_PAGE = 15;
const NO_ACCESS = 'You need the Content permission';
const dateText = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

const NewsletterManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userPermissions, userRole } = useAuth();
  const canSend = userRole === 'super_admin' || (userPermissions || []).includes('content');

  const [tab, setTab] = useState('people');
  const [subs, setSubs] = useState([]);
  const [campaigns, setCampaigns] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [compose, setCompose] = useState(null); // null | { subject, body }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSubs(await newsletterService.getAllSubscribers());
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
    newsletterService.getCampaigns().then(setCampaigns).catch(() => setCampaigns([]));
    getAllEmailTemplates({ category: 'marketing' })
      .then((list) => setTemplates((Array.isArray(list) ? list : []).filter((t) => t.isActive !== false)))
      .catch(() => setTemplates([])); // needs the Settings permission; compose still works without templates
  }, []);
  useEffect(() => { load(); }, [load]);

  // "Use template" on the templates page opens the composer here.
  useEffect(() => {
    if (location.state?.compose) {
      setCompose(location.state.compose);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const stats = useMemo(() => subscriberStats(subs), [subs]);
  const rows = useMemo(() => subs
    .filter((s) => status === 'all' || s.status === status)
    .filter((s) => matchesSubscriber(s, search))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [subs, status, search]);
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const sentCount = (campaigns || []).length;

  const exportCsv = () => {
    const list = subs.filter((s) => s.status === 'subscribed');
    const blob = new Blob([`\uFEFF${subscribersCsv(list)}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const changeStatus = (s, next) => dispatch(openConfirmDialog({
    title: next === 'unsubscribed' ? 'Unsubscribe this person' : 'Subscribe again',
    message: next === 'unsubscribed'
      ? `${s.email} will stop getting newsletters. You can subscribe them again later.`
      : `Only do this if ${s.email} asked to get newsletters again.`,
    confirmText: next === 'unsubscribed' ? 'Unsubscribe' : 'Subscribe again',
    isDangerous: next === 'unsubscribed',
    onConfirm: async () => {
      setBusyId(s.id);
      try {
        await newsletterService.setStatus(s.id, next);
        setSubs((prev) => prev.map((x) => (x.id === s.id ? { ...x, status: next } : x)));
        dispatch(addNotification({ type: 'success', message: next === 'unsubscribed' ? 'Unsubscribed' : 'Subscribed again' }));
      } catch {
        dispatch(addNotification({ type: 'error', message: "Couldn't change the subscription. Please try again." }));
      } finally {
        setBusyId(null);
      }
    },
  }));

  const menu = (s) => [
    { label: 'Copy email', icon: Copy, onClick: () => navigator.clipboard?.writeText(s.email).catch(() => {}) },
    canSend && (s.status === 'subscribed'
      ? { label: 'Unsubscribe', icon: MailX, danger: true, onClick: () => changeStatus(s, 'unsubscribed') }
      : { label: 'Subscribe again', icon: MailCheck, onClick: () => changeStatus(s, 'subscribed') }),
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Newsletter"
        subtitle="People who signed up on the website, and the newsletters sent to them."
        actions={(
          <>
            <Button icon={Download} onClick={exportCsv} disabled={!stats.subscribed}>Export CSV</Button>
            <Button variant="primary" icon={PenSquare} disabled={!canSend || !stats.subscribed} title={!canSend ? NO_ACCESS : !stats.subscribed ? 'Nobody is subscribed yet' : undefined} onClick={() => setCompose({})}>
              Write a newsletter
            </Button>
          </>
        )}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && !error && subs.length > 0 && (
          <StatRow items={[
            { label: 'Subscribed', value: stats.subscribed, sub: stats.total ? `${Math.round((stats.subscribed / stats.total) * 100)}% of everyone who signed up` : '', onClick: () => { setTab('people'); setStatus('subscribed'); setPage(1); }, active: tab === 'people' && status === 'subscribed' },
            { label: 'New this week', value: stats.thisWeek, sub: 'Signed up in the last 7 days' },
            { label: 'Unsubscribed', value: stats.unsubscribed, onClick: () => { setTab('people'); setStatus('unsubscribed'); setPage(1); }, active: tab === 'people' && status === 'unsubscribed' },
            { label: 'Newsletters sent', value: campaigns ? sentCount : '…', onClick: () => setTab('sent'), active: tab === 'sent' },
          ]} />
        )}

        <div role="tablist" aria-label="Subscribers or sent newsletters" className="flex gap-6 border-b border-gray-200">
          {[['people', 'Subscribers', stats.total], ['sent', 'Sent newsletters', campaigns ? sentCount : '…']].map(([key, label, n]) => (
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

        {tab === 'people' ? (
          <>
            <Toolbar>
              <Tabs
                label="Filter by status"
                value={status}
                onChange={(v) => { setStatus(v); setPage(1); }}
                items={[
                  { value: 'all', label: 'All', count: stats.total },
                  { value: 'subscribed', label: 'Subscribed', count: stats.subscribed },
                  { value: 'unsubscribed', label: 'Unsubscribed', count: stats.unsubscribed },
                ]}
              />
              <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
                <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search email or name…" label="Search subscribers" />
                {(search || status !== 'all') && <Button variant="ghost" className="px-3" onClick={() => { setSearch(''); setStatus('all'); setPage(1); }}>Clear</Button>}
              </div>
            </Toolbar>

            <DataState
              loading={loading}
              error={error}
              isEmpty={rows.length === 0}
              onRetry={load}
              skeleton={<SkeletonTable rows={8} />}
              empty={subs.length
                ? { message: 'Nobody matches these filters.', actionLabel: 'Clear filters', onAction: () => { setSearch(''); setStatus('all'); } }
                : { message: 'Nobody has signed up yet. The form is at the bottom of the website pages.' }}
            >
              <section className="overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <table className="hidden w-full text-left text-sm md:table">
                  <thead className="text-xs text-gray-500">
                    <tr className="border-b border-gray-100">
                      <th className="px-6 py-3 font-medium">Subscriber</th>
                      <th className="px-5 py-3 font-medium">Signed up</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((s) => (
                      <tr key={s.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50/60 ${busyId === s.id ? 'opacity-50' : ''}`}>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={s.name || s.email} muted={s.status !== 'subscribed'} />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-gray-900">{s.email}</p>
                              {s.name && <p className="truncate text-xs text-gray-500">{s.name}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-gray-600"><span title={new Date(s.createdAt).toLocaleString('en-GB')}>{timeAgo(s.createdAt)}</span></td>
                        <td className="px-5 py-3.5"><Pill config={SUBSCRIBER_STATUS[s.status] || SUBSCRIBER_STATUS.subscribed} /></td>
                        <td className="px-5 py-3.5"><div className="flex justify-end"><ActionsMenu items={menu(s)} label={`Actions for ${s.email}`} /></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <ul className="divide-y divide-gray-50 md:hidden">
                  {shown.map((s) => (
                    <li key={s.id} className="flex items-center gap-3 px-4 py-3.5">
                      <Avatar name={s.name || s.email} muted={s.status !== 'subscribed'} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900">{s.email}</p>
                        <p className="text-xs text-gray-500">{(SUBSCRIBER_STATUS[s.status] || SUBSCRIBER_STATUS.subscribed).label} · {timeAgo(s.createdAt)}</p>
                      </div>
                      <ActionsMenu items={menu(s)} label={`Actions for ${s.email}`} />
                    </li>
                  ))}
                </ul>
                <div className="border-t border-gray-100 px-5 py-3"><Pager page={page} total={rows.length} perPage={PER_PAGE} onPage={setPage} /></div>
              </section>
            </DataState>
          </>
        ) : (
          <DataState
            loading={campaigns === null}
            error={null}
            isEmpty={!campaigns || campaigns.length === 0}
            skeleton={<SkeletonTable rows={4} />}
            empty={{ message: 'No newsletters sent yet.', actionLabel: canSend && stats.subscribed ? 'Write the first one' : undefined, onAction: canSend && stats.subscribed ? () => setCompose({}) : undefined }}
          >
            <ul className="space-y-3">
              {(campaigns || []).map((c) => {
                const st = CAMPAIGN_STATUS[c.status] || CAMPAIGN_STATUS.sent;
                const failed = c.failedSends || 0;
                return (
                  <li key={c.id} className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:flex-row sm:items-center">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#004fa2]/10 text-[#004fa2]"><Send size={18} aria-hidden="true" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900">{c.subject}</p>
                      <p className="mt-0.5 text-sm text-gray-500">{c.sentAt ? `Sent ${dateText(c.sentAt)}` : `Started ${dateText(c.createdAt)}`}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div><p className="text-xs text-gray-400">Recipients</p><p className="font-medium tabular-nums text-gray-900">{c.totalRecipients ?? '—'}</p></div>
                      <div><p className="text-xs text-gray-400">Delivered</p><p className="font-medium tabular-nums text-gray-900">{c.status === 'sending' ? '…' : (c.successfulSends ?? '—')}</p></div>
                      {failed > 0 && <div><p className="text-xs text-gray-400">Failed</p><p className="font-medium tabular-nums text-red-600">{failed}</p></div>}
                      <Pill config={st} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </DataState>
        )}
      </div>

      <ComposeDialog
        open={!!compose}
        initial={compose}
        onClose={() => setCompose(null)}
        recipients={stats.subscribed}
        templates={templates}
        onSent={(res) => {
          dispatch(addNotification({ type: 'success', message: `Sending to ${res?.totalRecipients ?? stats.subscribed} people. It can take a few minutes.` }));
          setTab('sent');
          newsletterService.getCampaigns().then(setCampaigns).catch(() => {});
        }}
      />
    </AdminLayout>
  );
};

export default NewsletterManagementPage;
