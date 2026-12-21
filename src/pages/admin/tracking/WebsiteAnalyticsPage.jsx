/**
 * Website analytics (admin) - C-087 redesign, wired to real GA4 data in C-089/C-090.
 * References: "Analytics UI - traffic sources" (Volument) and "Sisyphus - dashboard charts (light mode)"
 * by Jordan Hughes (Dribbble). Reads GET /admin/analytics/website (C-089): while GA_SERVICE_ACCOUNT_JSON
 * is not yet set on the API, the route answers configured:false and this screen falls back to the
 * same sample numbers as before, with a banner saying so (Q-009, C-048 step 2).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link2, Monitor, Search as SearchIcon, Users } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { DataState, SkeletonStats } from '../../../components/states';
import { PageHeader, SearchInput, Select, StatRow } from '../../../components/admin/ui/AdminKit';
import { BarChart, SampleBanner, ShareList } from '../../../components/admin/insights/InsightParts';
import {
  devices as sampleDevices, locations as sampleLocations, siteStats, topPages as sampleTopPages,
  trafficSources as sampleTrafficSources, dailyViews as sampleDailyViews,
} from '../../../utils/sampleInsights';
import analyticsService from '../../../services/analyticsService';

const GA_RANGES = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

const num = (n) => Number(n || 0).toLocaleString('en-GB');
const sub = (c) => (c === null || c === undefined ? undefined : `${c >= 0 ? '+' : '−'}${Math.abs(c)}% vs the period before`);

/** GA4 gives dates as "20261218"; show them the way the rest of the admin does. */
const shortDate = (yyyymmdd) => {
  const s = String(yyyymmdd || '');
  if (s.length !== 8) return s;
  const d = new Date(`${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

/** Adds a `share` (% of the column's own total) so ShareList's bars still make sense on real data. */
const withShare = (rows) => {
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  return rows.map((r) => ({ ...r, share: Math.round((r.value / total) * 1000) / 10 }));
};

const WebsiteAnalyticsPage = () => {
  const [range, setRange] = useState('30d');
  const [q, setQ] = useState('');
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

  const chartData = useMemo(
    () => (real ? real.daily.map((d) => ({ day: shortDate(d.date), views: d.sessions })) : sampleDailyViews),
    [real],
  );
  const sourceRows = useMemo(
    () => (real ? withShare(real.sources.map((s) => ({ label: s.source, value: s.sessions }))) : sampleTrafficSources),
    [real],
  );
  const deviceRows = useMemo(
    () => (real ? withShare(real.devices.map((d) => ({ label: d.device, value: d.users }))) : sampleDevices),
    [real],
  );
  const countryRows = useMemo(
    () => (real ? withShare(real.countries.map((c) => ({ label: c.country, value: c.users }))) : sampleLocations),
    [real],
  );
  const funnelRows = useMemo(
    () => (real ? withShare(real.funnel.map((f) => ({ label: f.label, value: f.users }))) : []),
    [real],
  );
  const pageRows = useMemo(
    () => (real ? real.topPages.map((p) => ({ path: p.path, title: p.path, views: p.views })) : sampleTopPages),
    [real],
  );
  const pages = useMemo(
    () => pageRows.filter((p) => `${p.title} ${p.path}`.toLowerCase().includes(q.trim().toLowerCase())),
    [pageRows, q],
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Website analytics"
        subtitle="Who visits the website, from where, and what they look at."
        actions={<Select label="Period" value={range} onChange={setRange} options={GA_RANGES} />}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        <DataState loading={loading} error={error} isEmpty={false} onRetry={() => load(range)} skeleton={<SkeletonStats />}>
          {!real && (
            <SampleBanner>
              {data && !data.configured && data.reason
                ? data.reason
                : 'The visitor and page numbers below are examples, not real traffic, until the GA4 key is set.'}
            </SampleBanner>
          )}

          <StatRow items={real ? [
            { label: 'Visitors', value: num(real.totals.users) },
            { label: 'Sessions', value: num(real.totals.sessions) },
            { label: 'Page views', value: num(real.totals.pageViews) },
            { label: 'Engaged sessions', value: `${real.totals.engagementRate}%` },
          ] : [
            { label: 'Visitors', value: num(siteStats.visitors.value), sub: sub(siteStats.visitors.change) },
            { label: 'Page views', value: num(siteStats.pageViews.value), sub: sub(siteStats.pageViews.change) },
            { label: 'Average visit', value: siteStats.avgSession.value, sub: sub(siteStats.avgSession.change) },
            { label: 'Conversions', value: num(siteStats.conversions.value), sub: sub(siteStats.conversions.change) },
          ]} />

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <Card className="xl:col-span-2">
              <CardHeader title="Sessions" subtitle="Every day in this period" icon={Monitor} />
              <BarChart data={chartData} />
            </Card>
            <Card>
              <CardHeader title="Where visitors come from" subtitle="Traffic sources" icon={Link2} />
              <ShareList rows={sourceRows} />
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <Card className="xl:col-span-2 !p-0 overflow-hidden">
              <div className="p-5 pb-3">
                <CardHeader title="Most visited pages" subtitle="Top pages on the website" icon={SearchIcon}>
                  <SearchInput value={q} onChange={setQ} placeholder="Search pages…" />
                </CardHeader>
              </div>
              {pages.length === 0 ? (
                <p className="px-5 pb-6 text-sm text-gray-500">No page matches “{q}”.</p>
              ) : (
                <>
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-gray-400">
                          <th className="px-5 py-3 font-medium">Page</th>
                          <th className="px-5 py-3 font-medium text-right">Views</th>
                          {!real && <th className="px-5 py-3 font-medium text-right">Visitors</th>}
                          {!real && <th className="px-5 py-3 font-medium text-right">Time on page</th>}
                          {!real && <th className="px-5 py-3 font-medium text-right">Left straight away</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {pages.map((p) => (
                          <tr key={p.path} className="border-t border-gray-100">
                            <td className="px-5 py-3.5"><p className="font-medium text-gray-900">{p.title}</p><p className="text-xs text-gray-400">{p.path}</p></td>
                            <td className="px-5 py-3.5 text-right tabular-nums text-gray-900">{num(p.views)}</td>
                            {!real && <td className="px-5 py-3.5 text-right tabular-nums text-gray-600">{num(p.visitors)}</td>}
                            {!real && <td className="px-5 py-3.5 text-right text-gray-600">{p.avgTime}</td>}
                            {!real && <td className="px-5 py-3.5 text-right tabular-nums text-gray-600">{p.bounce}%</td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <ul className="md:hidden divide-y divide-gray-100">
                    {pages.map((p) => (
                      <li key={p.path} className="px-5 py-3.5">
                        <p className="font-medium text-gray-900">{p.title}</p>
                        <p className="mt-1 text-xs text-gray-500">{num(p.views)} views{!real ? ` · ${num(p.visitors)} visitors · ${p.avgTime}` : ''}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Card>

            <div className="space-y-5">
              <Card>
                <CardHeader title="Devices" icon={Monitor} />
                <ShareList rows={deviceRows} />
              </Card>
              <Card>
                <CardHeader title="Countries" icon={Users} />
                <ShareList rows={countryRows} />
              </Card>
            </div>
          </div>

          {real ? (
            <Card>
              <CardHeader title="Sign-up funnel" subtitle="Visitors at each stage of applying for a course" icon={Users} />
              <ShareList rows={funnelRows} />
            </Card>
          ) : (
            <Card>
              <CardHeader title="How people behave" subtitle="Engagement" icon={Users} />
              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Pages per session', value: '3.52' },
                  { label: 'New vs returning', value: '65% / 35%' },
                  { label: 'Conversion rate', value: '3.29%' },
                  { label: 'Exit rate', value: '42.1%' },
                ].map((e) => (
                  <div key={e.label}>
                    <dt className="text-xs text-gray-500">{e.label}</dt>
                    <dd className="mt-1 text-2xl font-medium tabular-nums text-gray-900">{e.value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          )}
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default WebsiteAnalyticsPage;
