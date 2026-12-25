/**
 * Activity logs (admin) - C-073 redesign in the dashboard style: a timeline grouped by day.
 * Shows the newest 100 events from GET /admin/logs.
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Download, Globe, MapPin, RefreshCw } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import activityLogService from '../../../services/activityLogService';
import { DataState, SkeletonList } from '../../../components/states';
import {
  Avatar, Button, PageHeader, Pager, SearchInput, Select, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { CATEGORIES, TONES, typeOf } from '../../../components/admin/activity/activityConfig';
import { groupByDay, placeOf, timeAgo } from '../../../utils/activityLogView';

const PER_PAGE = 25;
const RANGES = { all: 'Any time', today: 'Today', week: 'Last 7 days', month: 'Last 30 days' };

const since = (range) => {
  const d = new Date();
  if (range === 'today') { d.setHours(0, 0, 0, 0); return d; }
  if (range === 'week') return new Date(d.getTime() - 7 * 86400000);
  if (range === 'month') return new Date(d.getTime() - 30 * 86400000);
  return null;
};

const ActivityLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [range, setRange] = useState('all');
  const [problemsOnly, setProblemsOnly] = useState(false);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { logs: rows, error: apiError } = await activityLogService.getLogs({ limit: 100 });
      if (apiError) setError(apiError);
      setLogs([...(rows || [])].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
    } catch (err) {
      setError(err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => {
    const today = since('today');
    return {
      total: logs.length,
      today: logs.filter((l) => new Date(l.timestamp) >= today).length,
      signIns: logs.filter((l) => l.type === 'login').length,
      problems: logs.filter((l) => l.severity === 'error' || l.type === 'login_failed').length,
      people: new Set(logs.map((l) => l.user?.id).filter(Boolean)).size,
    };
  }, [logs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const from = since(range);
    return logs
      .filter((l) => category === 'all' || typeOf(l).category === category)
      .filter((l) => !from || new Date(l.timestamp) >= from)
      .filter((l) => !problemsOnly || l.severity === 'error' || l.severity === 'warning' || l.type === 'login_failed')
      .filter((l) => !q || [l.id, l.description, l.user?.name, l.user?.email, l.ipAddress, placeOf(l), l.isp].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [logs, search, category, range, problemsOnly]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const groups = groupByDay(rows);
  const filtersOn = search || category !== 'all' || range !== 'all' || problemsOnly;
  const reset = () => { setSearch(''); setCategory('all'); setRange('all'); setProblemsOnly(false); setPage(1); };

  return (
    <AdminLayout>
      <PageHeader
        title="Activity logs"
        subtitle="Who did what in the admin, newest first. Shows the latest 100 events."
        actions={(
          <>
            <Button icon={RefreshCw} onClick={load} loading={loading}>Refresh</Button>
            <Button icon={Download} onClick={() => activityLogService.exportLogs()} disabled={!logs.length}>Export</Button>
          </>
        )}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && logs.length > 0 && (
          <StatRow items={[
            { label: 'Events', value: stats.total, sub: `${stats.people} people` },
            { label: 'Today', value: stats.today, sub: 'Since midnight', onClick: () => { setRange(range === 'today' ? 'all' : 'today'); setPage(1); }, active: range === 'today' },
            { label: 'Sign-ins', value: stats.signIns, onClick: () => { setCategory(category === 'auth' ? 'all' : 'auth'); setPage(1); }, active: category === 'auth' },
            { label: 'Problems', value: stats.problems, sub: stats.problems ? 'Errors and failed sign-ins' : 'Nothing went wrong', onClick: () => { setProblemsOnly(!problemsOnly); setPage(1); }, active: problemsOnly },
          ]} />
        )}

        <Toolbar>
          <Tabs
            label="Filter by area"
            value={category}
            onChange={(v) => { setCategory(v); setPage(1); }}
            items={[{ value: 'all', label: 'All' }, ...['auth', 'content', 'users', 'payments'].map((k) => ({ value: k, label: CATEGORIES[k] }))]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search person, action, IP…" />
            <Select label="Time" value={range} onChange={(v) => { setRange(v); setPage(1); }} options={Object.entries(RANGES).map(([value, label]) => ({ value, label }))} />
            {filtersOn && <Button variant="ghost" onClick={reset} className="px-3">Clear</Button>}
          </div>
        </Toolbar>

        <DataState
          loading={loading}
          error={logs.length === 0 ? error : null}
          isEmpty={rows.length === 0}
          onRetry={load}
          skeleton={<SkeletonList />}
          empty={logs.length > 0
            ? { message: 'No events match these filters.', actionLabel: 'Clear filters', onAction: reset }
            : { message: 'No activity has been recorded yet.' }}
        >
          <section className="bg-white rounded-3xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-2 sm:p-3">
            {groups.map((g) => (
              <div key={g.label}>
                <h2 className="px-3 pt-4 pb-2 text-xs font-medium text-gray-400">{g.label}</h2>
                <ul>
                  {g.items.map((log) => {
                    const t = typeOf(log);
                    const Icon = t.icon;
                    const bad = log.severity === 'error' || log.type === 'login_failed';
                    return (
                      <li key={log.id}>
                        <Link
                          to={`/admin/activity-logs/${log.id}`}
                          className="group flex items-center gap-3 sm:gap-4 rounded-2xl px-3 py-3 hover:bg-gray-50 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"
                        >
                          <span className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${TONES[bad ? 'red' : t.tone]}`}>
                            <Icon size={17} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-gray-900 truncate">{log.description}</span>
                            <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
                              <span>{t.label}</span>
                              {placeOf(log) && <span className="inline-flex items-center gap-1"><MapPin size={12} aria-hidden="true" />{placeOf(log)}</span>}
                              {log.ipAddress && <span className="hidden sm:inline-flex items-center gap-1"><Globe size={12} aria-hidden="true" />{log.ipAddress}</span>}
                            </span>
                          </span>
                          <span className="hidden md:flex items-center gap-2 min-w-0 max-w-[200px]">
                            <Avatar name={log.user?.name} src={log.user?.avatar} size="sm" />
                            <span className="truncate text-sm text-gray-600">{log.user?.name || 'System'}</span>
                          </span>
                          <span className="w-24 shrink-0 text-right text-xs text-gray-400 tabular-nums" title={new Date(log.timestamp).toLocaleString('en-GB')}>
                            {timeAgo(log.timestamp)}
                          </span>
                          <ChevronRight size={16} className="shrink-0 text-gray-300 group-hover:text-gray-500" aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <div className="border-t border-gray-100 mt-2 px-3 pt-4 pb-2">
              <Pager page={current} total={filtered.length} perPage={PER_PAGE} onPage={setPage} />
            </div>
          </section>
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default ActivityLogsPage;
