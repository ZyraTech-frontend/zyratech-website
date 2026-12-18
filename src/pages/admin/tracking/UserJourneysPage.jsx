/**
 * User journeys (admin) - C-087 redesign in the dashboard style.
 * Reference: "Sisyphus - dashboard charts (light mode)" by Jordan Hughes (Dribbble). NOT connected to
 * visitor data yet: the journeys are samples and the screen says so (Q-009, C-048 step 2).
 * Export CSV was removed (nothing to export); the help panel was folded into the page subtitle.
 */
import React, { useMemo, useState } from 'react';
import { ChevronRight, Clock, MapPin, MousePointerClick, Smartphone } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { PageHeader, Pill, Select, StatRow, Tabs, Toolbar } from '../../../components/admin/ui/AdminKit';
import { SampleBanner } from '../../../components/admin/insights/InsightParts';
import { JOURNEY_STATUS, RANGES, journeyStats, journeys } from '../../../utils/sampleInsights';
import { timeAgo } from '../../../utils/activityLogView';

const UserJourneysPage = () => {
  const [range, setRange] = useState('7days');
  const [status, setStatus] = useState('all');
  const [openId, setOpenId] = useState(null);
  const rows = useMemo(() => journeys.filter((j) => status === 'all' || j.status === status), [status]);
  const open = journeys.find((j) => j.id === openId) || null;

  return (
    <AdminLayout>
      <PageHeader
        title="User journeys"
        subtitle="The pages a visitor went through, from landing to signing up or leaving."
        actions={<Select label="Period" value={range} onChange={setRange} options={RANGES} />}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        <SampleBanner>The journeys below are examples, not real visitors.</SampleBanner>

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
      </div>
    </AdminLayout>
  );
};

export default UserJourneysPage;
