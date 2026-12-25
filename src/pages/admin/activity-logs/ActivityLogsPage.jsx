/**
 * Activity logs (admin) - C-073 redesign in the dashboard style: a timeline grouped by day.
 * The API pages, filters and searches the whole history (C-122).
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Download, Globe, MapPin, RefreshCw } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import activityLogService from '../../../services/activityLogService';
import { DataState, SkeletonList } from '../../../components/states';
import {
  Avatar, Button, PageHeader, Pager, SearchInput, Select, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { CATEGORIES, TONES, typeOf } from '../../../components/admin/activity/activityConfig';
import { groupByDay, nameOf, placeOf, timeAgo } from '../../../utils/activityLogView';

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
  // Filters live in the web address, so Back from an entry returns to the same place
  const [params, setParams] = useSearchParams();
  const category = params.get('area') || 'all';
  const range = RANGES[params.get('time')] ? params.get('time') : 'all';
  const problemsOnly = params.get('problems') === 'yes';
  const query = params.get('q') || '';
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);

  const [search, setSearch] = useState(query);
  const [result, setResult] = useState({ logs: [], total: 0 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const request = useRef(0);
  const topRef = useRef(null);

  /** Changes filters; any change but the page itself goes back to page 1. */
  const change = useCallback((values) => {
    setParams((now) => {
      const next = new URLSearchParams(now);
      next.delete('page');
      Object.entries(values).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
      return next;
    }, { replace: true });
  }, [setParams]);

  const filters = useMemo(() => ({
    area: category === 'all' ? undefined : category,
    search: query || undefined,
    problems: problemsOnly || undefined,
    from: since(range)?.toISOString(),
  }), [category, query, problemsOnly, range]);

  const load = useCallback(async () => {
    const mine = ++request.current;
    setLoading(true);
    setError(null);
    activityLogService.getSummary().then((s) => mine === request.current && setStats(s)).catch(() => {});
    const { logs, pagination, error: apiError } = await activityLogService.getLogs({ ...filters, page, limit: PER_PAGE });
    if (mine !== request.current) return; // a newer search has started
    setError(apiError || null);
    setResult({ logs: logs || [], total: pagination?.total || 0 });
    setLoading(false);
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);

  // Search when the typing pauses
  useEffect(() => {
    if (search.trim() === query) return undefined;
    const timer = setTimeout(() => change({ q: search.trim() }), 400);
    return () => clearTimeout(timer);
  }, [search, query, change]);

  // A page past the end (an old link, or a filter that now matches less)
  const lastPage = Math.max(1, Math.ceil(result.total / PER_PAGE));
  useEffect(() => { if (!loading && !error && page > lastPage) change({ page: lastPage > 1 ? String(lastPage) : '' }); }, [loading, error, page, lastPage, change]);

  const rows = result.logs;
  const groups = groupByDay(rows);
  const filtersOn = !!(query || category !== 'all' || range !== 'all' || problemsOnly);
  const reset = () => { setSearch(''); setParams({}, { replace: true }); };
  const exportRows = async () => {
    setExporting(true);
    setExportFailed(!(await activityLogService.exportLogs(filters)));
    setExporting(false);
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Activity logs"
        subtitle="Everything done in the admin, newest first."
        actions={(
          <>
            <Button icon={RefreshCw} onClick={load} loading={loading}>Refresh</Button>
            <Button icon={Download} onClick={exportRows} loading={exporting} disabled={!rows.length} title="Saves the newest 1,000 that match your filters">Export</Button>
          </>
        )}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {exportFailed && <p role="alert" className="rounded-2xl bg-red-50 px-5 py-3 text-sm text-red-700">The file could not be made. Please try again.</p>}
        {stats?.total > 0 && (
          <StatRow items={[
            { label: 'Events', value: stats.total, sub: `${stats.people} people` },
            { label: 'Today', value: stats.today, sub: 'Since midnight', onClick: () => change({ time: range === 'today' ? '' : 'today' }), active: range === 'today' },
            { label: 'Sign-ins', value: stats.signIns, sub: 'Since records began', onClick: () => change({ area: category === 'auth' ? '' : 'auth' }), active: category === 'auth' },
            { label: 'Problems', value: stats.problems, sub: stats.problems ? 'Errors and failed sign-ins' : 'Nothing went wrong', onClick: () => change({ problems: problemsOnly ? '' : 'yes' }), active: problemsOnly },
          ]} />
        )}

        <Toolbar>
          <Tabs
            label="Filter by area"
            value={category}
            onChange={(v) => change({ area: v === 'all' ? '' : v })}
            items={[{ value: 'all', label: 'All' }, ...['auth', 'content', 'users', 'payments'].map((k) => ({ value: k, label: k === 'content' ? 'Content and settings' : CATEGORIES[k] }))]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={setSearch} placeholder="Search person, place, network, IP…" />
            <Select label="Time" value={range} onChange={(v) => change({ time: v === 'all' ? '' : v })} options={Object.entries(RANGES).map(([value, label]) => ({ value, label }))} />
            {filtersOn && <Button variant="ghost" onClick={reset} className="px-3">Clear</Button>}
          </div>
        </Toolbar>

        <DataState
          loading={loading}
          error={error}
          isEmpty={rows.length === 0}
          onRetry={load}
          skeleton={<SkeletonList />}
          empty={filtersOn
            ? { message: 'No events match these filters.', actionLabel: 'Clear filters', onAction: reset }
            : { message: 'No activity has been recorded yet.' }}
        >
          <section ref={topRef} aria-busy={loading} className="bg-white rounded-3xl shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-2 sm:p-3">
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
                          state={{ from: `/admin/activity-logs?${params}` }}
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
                            <Avatar name={nameOf(log)} src={log.user?.avatar} size="sm" />
                            <span className="truncate text-sm text-gray-600">{nameOf(log)}</span>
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
              <Pager page={Math.min(page, lastPage)} total={result.total} perPage={PER_PAGE} onPage={(n) => { change({ page: n > 1 ? String(n) : '' }); topRef.current?.scrollIntoView?.({ block: 'start' }); }} />
            </div>
          </section>
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default ActivityLogsPage;
