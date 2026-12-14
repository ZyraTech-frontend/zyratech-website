/**
 * Reports (super admin) — C-024
 * Real summary figures from GET /admin/analytics/overview, with a CSV download of the same
 * figures. The old saved-report list, "create report" and email schedule were mock-ups with
 * nothing behind them and were removed (2026-12-14).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Building, DollarSign, Download, GraduationCap, RefreshCw, Users } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { DataState, SkeletonStats } from '../../../components/states';
import analyticsService from '../../../services/analyticsService';
import { Breakdown, Figure } from '../../../components/admin/analytics/OverviewParts';
import { ghs } from '../../../utils/numberFormat';
import { overviewToCsvRows, toCsv } from '../../../utils/overviewCsv';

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

  useEffect(() => {
    load();
  }, [load]);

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

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
            <p className="text-sm text-gray-500 mt-1">
              Summary of our own records{d ? ` as of ${new Date(d.generatedAt).toLocaleString()}` : ''}.
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white disabled:opacity-50">
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
            <button type="button" onClick={download} disabled={!d} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#004fa2] text-white text-sm font-medium disabled:opacity-50">
              <Download size={16} /> Download CSV
            </button>
          </div>
        </div>

        <DataState loading={loading} error={error} isEmpty={!d} onRetry={load} skeleton={<SkeletonStats />}>
          {d && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Figure icon={GraduationCap} label="Course applications" value={d.training.applications} note={`${d.training.applicationsThisMonth} this month`} />
                <Figure icon={DollarSign} label="Revenue this month" value={ghs(d.revenue.thisMonth)} note={`Last month ${ghs(d.revenue.lastMonth)}`} />
                <Figure icon={Users} label="Approved students" value={d.training.approved} note="Course applications approved" />
                <Figure icon={Building} label="Active partners" value={d.partnerships.activePartners} note={`${d.partnerships.pending} applications pending`} />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Breakdown
                  title="Revenue"
                  icon={DollarSign}
                  rows={[
                    ['All time', ghs(d.revenue.total)],
                    ['Training', ghs(d.revenue.training)],
                    ['Projects', ghs(d.revenue.projects)],
                    ['This month', ghs(d.revenue.thisMonth)],
                    ['Last month', ghs(d.revenue.lastMonth)],
                  ]}
                />
                <Breakdown
                  title="Applications"
                  icon={GraduationCap}
                  rows={[
                    ['Course applications (pending · approved · rejected)', `${d.training.pending} · ${d.training.approved} · ${d.training.rejected}`],
                    ['Job applications (pending · approved · rejected)', `${d.jobs.pending} · ${d.jobs.approved} · ${d.jobs.rejected}`],
                    ['Project requests (pending · approved)', `${d.projects.requestsPending} · ${d.projects.requestsApproved}`],
                    ['Partnership applications (pending · approved)', `${d.partnerships.pending} · ${d.partnerships.approved}`],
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
