/**
 * Website analytics (admin) - C-087 redesign in the dashboard style.
 * References: "Analytics UI - traffic sources" (Volument) and "Sisyphus - dashboard charts (light mode)"
 * by Jordan Hughes (Dribbble). NOT connected to visitor data yet: every number is a sample and the
 * screen says so (Q-009, C-048 step 2). The Export CSV button was removed: there was nothing to export.
 */
import React, { useMemo, useState } from 'react';
import { Link2, Monitor, Search as SearchIcon, Users } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { PageHeader, SearchInput, Select, StatRow } from '../../../components/admin/ui/AdminKit';
import { BarChart, Delta, SampleBanner, ShareList } from '../../../components/admin/insights/InsightParts';
import {
  RANGES, dailyViews, devices, engagement, locations, siteStats, topPages, trafficSources,
} from '../../../utils/sampleInsights';

const num = (n) => n.toLocaleString('en-GB');
const sub = (c) => `${c >= 0 ? '+' : '−'}${Math.abs(c)}% vs the period before`;

const WebsiteAnalyticsPage = () => {
  const [range, setRange] = useState('7days');
  const [q, setQ] = useState('');
  const pages = useMemo(() => topPages.filter((p) => `${p.title} ${p.path}`.toLowerCase().includes(q.trim().toLowerCase())), [q]);

  return (
    <AdminLayout>
      <PageHeader
        title="Website analytics"
        subtitle="Who visits the website, from where, and what they look at."
        actions={<Select label="Period" value={range} onChange={setRange} options={RANGES} />}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        <SampleBanner>The visitor and page numbers below are examples, not real traffic.</SampleBanner>

        <StatRow items={[
          { label: 'Visitors', value: num(siteStats.visitors.value), sub: sub(siteStats.visitors.change) },
          { label: 'Page views', value: num(siteStats.pageViews.value), sub: sub(siteStats.pageViews.change) },
          { label: 'Average visit', value: siteStats.avgSession.value, sub: sub(siteStats.avgSession.change) },
          { label: 'Conversions', value: num(siteStats.conversions.value), sub: sub(siteStats.conversions.change) },
        ]} />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <Card className="xl:col-span-2">
            <CardHeader title="Page views" subtitle="Every day this week" icon={Monitor} />
            <BarChart data={dailyViews} />
          </Card>
          <Card>
            <CardHeader title="Where visitors come from" subtitle="Traffic sources" icon={Link2} />
            <ShareList rows={trafficSources} />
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
                        <th className="px-5 py-3 font-medium text-right">Visitors</th>
                        <th className="px-5 py-3 font-medium text-right">Time on page</th>
                        <th className="px-5 py-3 font-medium text-right">Left straight away</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pages.map((p) => (
                        <tr key={p.path} className="border-t border-gray-100">
                          <td className="px-5 py-3.5"><p className="font-medium text-gray-900">{p.title}</p><p className="text-xs text-gray-400">{p.path}</p></td>
                          <td className="px-5 py-3.5 text-right tabular-nums text-gray-900">{num(p.views)}</td>
                          <td className="px-5 py-3.5 text-right tabular-nums text-gray-600">{num(p.visitors)}</td>
                          <td className="px-5 py-3.5 text-right text-gray-600">{p.avgTime}</td>
                          <td className="px-5 py-3.5 text-right tabular-nums text-gray-600">{p.bounce}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="md:hidden divide-y divide-gray-100">
                  {pages.map((p) => (
                    <li key={p.path} className="px-5 py-3.5">
                      <p className="font-medium text-gray-900">{p.title} <span className="text-xs font-normal text-gray-400">{p.path}</span></p>
                      <p className="mt-1 text-xs text-gray-500">{num(p.views)} views · {num(p.visitors)} visitors · {p.avgTime}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>

          <div className="space-y-5">
            <Card>
              <CardHeader title="Devices" icon={Monitor} />
              <ShareList rows={devices} />
            </Card>
            <Card>
              <CardHeader title="Countries" icon={Users} />
              <ShareList rows={locations} />
            </Card>
          </div>
        </div>

        <Card>
          <CardHeader title="How people behave" subtitle="Engagement" icon={Users} />
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {engagement.map((e) => (
              <div key={e.label}>
                <dt className="text-xs text-gray-500">{e.label}</dt>
                <dd className="mt-1 flex items-baseline gap-2"><span className="text-2xl font-medium tabular-nums text-gray-900">{e.value}</span><Delta value={e.change} /></dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default WebsiteAnalyticsPage;
