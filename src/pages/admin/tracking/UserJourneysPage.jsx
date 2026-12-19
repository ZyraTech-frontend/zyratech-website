/**
 * User journeys (admin) - C-087 redesign; turned into a real GA4 funnel in C-089/C-090.
 * Reference: "Sisyphus - dashboard charts (light mode)" by Jordan Hughes (Dribbble).
 * GA4 has no names or emails, so once GET /admin/analytics/website (C-089) is configured, the
 * per-person journey list is replaced by the visit -> course -> application -> payment funnel.
 * Until the GA4 key is set on the API, this screen still shows the earlier sample journeys with
 * a banner saying so (Q-009, C-048 step 2).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight, Clock, MapPin, MousePointerClick, Smartphone, TrendingDown } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { DataState, SkeletonStats } from '../../../components/states';
import { PageHeader, Pill, Select, StatRow, Tabs, Toolbar } from '../../../components/admin/ui/AdminKit';
import { SampleBanner } from '../../../components/admin/insights/InsightParts';
import { JOURNEY_STATUS, journeyStats, journeys } from '../../../utils/sampleInsights';
import { timeAgo } from '../../../utils/activityLogView';
import analyticsService from '../../../services/analyticsService';

const GA_RANGES = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

const num = (n) => Number(n || 0).toLocaleString('en-GB');
const pct = (n, of) => (of > 0 ? Math.round((n / of) * 1000) / 10 : 0);

/** One stage of the funnel: a bar sized against the first stage, plus the drop from the stage before. */
const FunnelStage = ({ stage, firstCount, prevCount }) => {
  const widthPct = Math.max(4, pct(stage.users, firstCount || 1));
  const dropped = prevCount === null ? null : prevCount - stage.users;
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-gray-700">{stage.label}</span>
        <span className="font-medium text-gray-900 tabular-nums">{num(stage.users)}</span>
      </div>
      <div className="mt-1.5 h-2.5 rounded-full bg-gray-100">
        <div className="h-full rounded-full bg-[#004fa2]" style={{ width: `${widthPct}%` }} />
      </div>
      <p className="mt-1 text-xs text-gray-400">
        {pct(stage.users, firstCount || 1)}% of visitors
        {dropped !== null && dropped > 0 && ` · ${num(dropped)} left at the previous step`}
      </p>
    </li>
  );
};

const UserJourneysPage = () => {
  const [range, setRange] = useState('30d');
  const [status, setStatus] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async (r) => {
    setLoading(true);
    setError(null);
    try {
      setData(await analyticsService.getWebsite(r));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(range); }, [load, range]);

  const real = data && data.configured ? data : null;
  const firstCount = real ? real.funnel[0]?.users || 0 : 0;
  const lastCount = real ? real.funnel[real.funnel.length - 1]?.users || 0 : 0;

  const rows = useMemo(() => journeys.filter((j) => status === 'all' || j.status === status), [status]);
  const open = journeys.find((j) => j.id === openId) || null;

  return (
    <AdminLayout>
      <PageHeader
        title="User journeys"
        subtitle="The steps visitors take, from landing on the website to signing up or paying."
        actions={<Select label="Period" value={range} onChange={setRange} options={GA_RANGES} />}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        <DataState loading={loading} error={error} isEmpty={false} onRetry={() => load(range)} skeleton={<SkeletonStats />}>
          {!real && (
            <SampleBanner>
              {data && !data.configured && data.reason
                ? data.reason
                : 'The journeys below are examples, not real visitors, until the GA4 key is set. Real journeys show a funnel, not a per-visitor list, because Google Analytics holds no names or emails.'}
            </SampleBanner>
          )}

          {real ? (
            <>
              <StatRow items={[
                { label: 'Visited the website', value: num(firstCount) },
                { label: 'Reached payment', value: num(lastCount), sub: `${pct(lastCount, firstCount)}% of visitors` },
                { label: 'Started an application', value: num(real.funnel.find((f) => f.key === 'started')?.users || 0) },
                { label: 'Submitted an application', value: num(real.funnel.find((f) => f.key === 'submitted')?.users || 0) },
              ]} />

              <Card>
                <CardHeader title="Sign-up funnel" subtitle="Each stage, and how many visitors reached it" icon={TrendingDown} />
                <ol className="space-y-5">
                  {real.funnel.map((stage, i) => (
                    <FunnelStage
                      key={stage.key}
                      stage={stage}
                      firstCount={firstCount}
                      prevCount={i === 0 ? null : real.funnel[i - 1].users}
                    />
                  ))}
                </ol>
              </Card>
            </>
          ) : (
            <>
              <StatRow items={[
                { label: 'Journeys', value: journeyStats.total.toLocaleString('en-GB'), sub: `Average ${journeyStats.avgDuration}` },
                { label: 'Signed up', value: journeyStats.converted, sub: `${journeyStats.conversionRate}% of journeys` },
                { label: 'Left without signing up', value: journeyStats.abandoned, sub: 'Reached the end of their visit' },
                { label: 'Browsing now', value: journeyStats.active, sub: 'On the website at the moment' },
              ]} />

              <Toolbar>
                <Tabs
                  label="Filter by outcome"
                  value={status}
                  onChange={(v) => { setStatus(v); setOpenId(null); }}
                  items={[
                    { value: 'all', label: 'All', count: journeys.length },
                    { value: 'converted', label: 'Signed up', count: journeys.filter((j) => j.status === 'converted').length },
                    { value: 'abandoned', label: 'Left', count: journeys.filter((j) => j.status === 'abandoned').length },
                    { value: 'active', label: 'Browsing now', count: journeys.filter((j) => j.status === 'active').length },
                  ]}
                />
              </Toolbar>

              <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-start">
                <ul className="xl:col-span-3 space-y-3" aria-label="Journeys">
                  {rows.length === 0 && <li className="rounded-3xl bg-white p-8 text-center text-sm text-gray-500">No journeys with this outcome.</li>}
                  {rows.map((j) => {
                    const active = j.id === openId;
                    return (
                      <li key={j.id}>
                        <button
                          type="button"
                          onClick={() => setOpenId(active ? null : j.id)}
                          aria-pressed={active}
                          className={`w-full text-left rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 ${active ? 'ring-2 ring-[#004fa2]/40' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <Pill config={JOURNEY_STATUS[j.status]} />
                                {j.goal && <span className="rounded-full bg-[#004fa2]/10 px-2.5 py-1 text-xs font-medium text-[#004fa2]">{j.goal}</span>}
                              </div>
                              <p className="mt-3 font-medium text-gray-900 truncate">{j.who}</p>
                              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                                <span className="inline-flex items-center gap-1"><Smartphone size={13} aria-hidden="true" />{j.device}</span>
                                <span className="inline-flex items-center gap-1"><MapPin size={13} aria-hidden="true" />{j.location}</span>
                                <span className="inline-flex items-center gap-1"><Clock size={13} aria-hidden="true" />{timeAgo(j.startedAt)}</span>
                              </p>
                            </div>
                            <ChevronRight size={18} className={`mt-1 shrink-0 text-gray-400 transition-transform ${active ? 'rotate-90' : ''}`} aria-hidden="true" />
                          </div>
                          <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                            {[['Time', j.duration], ['Pages', j.pages], ['Clicks', j.actions]].map(([k, v]) => (
                              <div key={k} className="rounded-2xl bg-gray-50 px-3 py-2"><dt className="text-xs text-gray-500">{k}</dt><dd className="font-medium text-gray-900">{v}</dd></div>
                            ))}
                          </dl>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="xl:col-span-2 xl:sticky xl:top-4">
                  {open ? (
                    <Card>
                      <CardHeader title={open.who} subtitle={`${open.device} · ${open.browser} · ${open.location}`} icon={MousePointerClick}>
                        <Pill config={JOURNEY_STATUS[open.status]} />
                      </CardHeader>
                      <p className="text-xs text-gray-400 mb-3">Path ({open.path.length} pages)</p>
                      <ol className="relative space-y-4 border-l border-gray-200 pl-5 ml-2">
                        {open.path.map((p, i) => (
                          <li key={p.url} className="relative">
                            <span className="absolute -left-[31px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#004fa2] text-[10px] font-medium text-white" aria-hidden="true">{i + 1}</span>
                            <p className="text-sm font-medium text-gray-900">{p.title}</p>
                            <p className="text-xs text-gray-400">{p.url} · {p.time}</p>
                          </li>
                        ))}
                      </ol>
                    </Card>
                  ) : (
                    <Card className="text-center py-12">
                      <MousePointerClick size={28} className="mx-auto text-gray-300" aria-hidden="true" />
                      <p className="mt-3 font-medium text-gray-900">Pick a journey</p>
                      <p className="mt-1 text-sm text-gray-500">Its pages show up here, in the order the visitor saw them.</p>
                    </Card>
                  )}
                </div>
              </div>
            </>
          )}
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default UserJourneysPage;
