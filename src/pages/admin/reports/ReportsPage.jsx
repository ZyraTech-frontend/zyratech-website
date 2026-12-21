/**
 * Reports (super admin) - C-024, redesigned in C-087 in the dashboard style.
 * Real summary figures from GET /admin/analytics/overview, with a CSV download of the same figures.
 * Everything on this screen is real data. Five states: loading, error (Try again), populated, offline.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { DollarSign, Download, GraduationCap, RefreshCw } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { DataState, SkeletonStats } from '../../../components/states';
import { Button, PageHeader, StatRow } from '../../../components/admin/ui/AdminKit';
import { SplitBar } from '../../../components/admin/insights/InsightParts';
import analyticsService from '../../../services/analyticsService';
import { ghs } from '../../../utils/numberFormat';
import { overviewToCsvRows, toCsv } from '../../../utils/overviewCsv';

const Funnel = ({ icon, title, rows }) => (
  <Card>
    <CardHeader title={title} icon={icon} />
    <ul className="space-y-5">
      {rows.map((r) => {
        const total = r.parts.reduce((s, p) => s + p.value, 0);
        return (
          <li key={r.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-gray-700">{r.label}</span>
              <span className="text-sm font-medium tabular-nums text-gray-900">{total}</span>
            </div>
            <div className="mt-2"><SplitBar label={r.label} parts={r.parts} /></div>
            <p className="mt-1.5 flex flex-wrap gap-x-4 text-xs text-gray-500">
              {r.parts.map((p) => (
                <span key={p.name} className="inline-flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${p.className}`} aria-hidden="true" />{p.value} {p.name}</span>
              ))}
            </p>
          </li>
        );
      })}
    </ul>
  </Card>
);

const ReportsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await analyticsService.getOverview());
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const download = () => {
    if (!data) return;
    const blob = new Blob([toCsv(overviewToCsvRows(data))], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zyratech-summary-${data.generatedAt.slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const d = data;
  const amber = 'bg-amber-400';
  const green = 'bg-emerald-500';
  const red = 'bg-red-400';
  const split = (pending, approved, rejected) => [
    { name: 'to review', value: pending, className: amber },
    { name: 'approved', value: approved, className: green },
    ...(rejected === undefined ? [] : [{ name: 'rejected', value: rejected, className: red }]),
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Reports"
        subtitle={d ? `Summary of our own records, updated ${new Date(d.generatedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}.` : 'Summary of our own records.'}
        actions={(
          <>
            <Button icon={RefreshCw} onClick={load} disabled={loading}>Refresh</Button>
            <Button variant="primary" icon={Download} onClick={download} disabled={!d}>Download CSV</Button>
          </>
        )}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        <DataState loading={loading} error={error} isEmpty={!d} onRetry={load} skeleton={<SkeletonStats />}>
          {d && (
            <>
              <StatRow items={[
                { label: 'Revenue this month', value: ghs(d.revenue.thisMonth), sub: `Last month ${ghs(d.revenue.lastMonth)}` },
                { label: 'Course applications', value: d.training.applications, sub: `${d.training.applicationsThisMonth} this month` },
                { label: 'Approved students', value: d.training.approved, sub: 'Course applications approved' },
                { label: 'Active partners', value: d.partnerships.activePartners, sub: `${d.partnerships.pending} applications pending` },
              ]} />

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <Card>
                  <CardHeader title="Revenue" subtitle="All payments received" icon={DollarSign} />
                  <p className="text-3xl font-medium tabular-nums tracking-tight text-gray-900">{ghs(d.revenue.total)}</p>
                  <p className="text-xs text-gray-400">All time</p>
                  <div className="mt-5"><SplitBar label="Training and projects share of revenue" parts={[{ value: d.revenue.training, className: 'bg-[#004fa2]' }, { value: d.revenue.projects, className: 'bg-[#004fa2]/25' }]} /></div>
                  <dl className="mt-4 space-y-3 text-sm">
                    {[['Training', d.revenue.training, 'bg-[#004fa2]'], ['Projects', d.revenue.projects, 'bg-[#004fa2]/25'], ['This month', d.revenue.thisMonth], ['Last month', d.revenue.lastMonth]].map(([k, v, dot]) => (
                      <div key={k} className="flex items-center justify-between border-t border-gray-100 pt-3 first:border-0 first:pt-0">
                        <dt className="inline-flex items-center gap-2 text-gray-600">{dot && <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />}{k}</dt>
                        <dd className="font-medium tabular-nums text-gray-900">{ghs(v)}</dd>
                      </div>
                    ))}
                  </dl>
                </Card>

                <Funnel
                  icon={GraduationCap}
                  title="Applications"
                  rows={[
                    { label: 'Course applications', parts: split(d.training.pending, d.training.approved, d.training.rejected) },
                    { label: 'Job applications', parts: split(d.jobs.pending, d.jobs.approved, d.jobs.rejected) },
                    { label: 'Project requests', parts: split(d.projects.requestsPending, d.projects.requestsApproved) },
                    { label: 'Partnership applications', parts: split(d.partnerships.pending, d.partnerships.approved) },
                  ]}
                />
              </div>
            </>
          )}
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default ReportsPage;
