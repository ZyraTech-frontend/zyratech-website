/**
 * Business Analytics (super admin) — C-024
 * Every figure comes from GET /admin/analytics/overview (our own records). Website visitor
 * figures come later from Google Analytics 4 (C-048).
 */
import React, { useCallback, useEffect, useState } from 'react';
import {
  Briefcase, CreditCard, DollarSign, FolderKanban, GraduationCap, Handshake, RefreshCw, Users,
} from 'lucide-react';
import AdminLayout from '../../components/admin/layout/AdminLayout';
import { DataState, SkeletonStats } from '../../components/states';
import analyticsService from '../../services/analyticsService';
import { Breakdown, Figure } from '../../components/admin/analytics/OverviewParts';
import { ghs, pct } from '../../utils/numberFormat';

const AnalyticsPage = () => {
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

  const d = data;
  const growth =
    d && d.revenue.lastMonth > 0
      ? `${d.revenue.thisMonth >= d.revenue.lastMonth ? '+' : ''}${Math.round(((d.revenue.thisMonth - d.revenue.lastMonth) / d.revenue.lastMonth) * 100)}% vs last month`
      : 'No revenue last month to compare';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Business Analytics</h1>
            <p className="text-sm text-gray-500 mt-1">
              Live figures from our own records{d ? `, as of ${new Date(d.generatedAt).toLocaleString()}` : ''}. Website visitor figures will come from Google Analytics.
            </p>
          </div>
          <button type="button" onClick={load} disabled={loading} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white disabled:opacity-50">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        <DataState loading={loading} error={error} isEmpty={!d} onRetry={load} skeleton={<SkeletonStats />}>
          {d && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Figure icon={DollarSign} label="Revenue (all time)" value={ghs(d.revenue.total)} note={`Training ${ghs(d.revenue.training)} · Projects ${ghs(d.revenue.projects)}`} />
                <Figure icon={DollarSign} label="Revenue this month" value={ghs(d.revenue.thisMonth)} note={growth} />
                <Figure icon={GraduationCap} label="Course applications" value={d.training.applications} note={`${d.training.applicationsThisMonth} this month`} />
                <Figure icon={CreditCard} label="Payment success" value={`${d.payments.successRate}%`} note={`${d.payments.completed} paid · ${d.payments.failed} failed`} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <Breakdown
                  title="Training"
                  icon={GraduationCap}
                  rows={[
                    ['Active courses', `${d.training.activeCourses} of ${d.training.totalCourses}`],
                    ['Applications pending', d.training.pending],
                    ['Applications approved', `${d.training.approved} (${pct(d.training.approved, d.training.applications)})`],
                    ['Applications rejected', d.training.rejected],
                  ]}
                />
                <Breakdown
                  title="Payments"
                  icon={CreditCard}
                  rows={[
                    ['All payments', d.payments.total],
                    ['Completed', d.payments.completed],
                    ['Pending', d.payments.pending],
                    ['Failed', d.payments.failed],
                    ['Refunded or refunding', d.payments.refunded],
                  ]}
                />
                <Breakdown
                  title="Jobs"
                  icon={Briefcase}
                  rows={[
                    ['Active listings', d.jobs.active],
                    ['Closed listings', d.jobs.closed],
                    ['Applications', d.jobs.applications],
                    ['Pending · approved · rejected', `${d.jobs.pending} · ${d.jobs.approved} · ${d.jobs.rejected}`],
                  ]}
                />
                <Breakdown
                  title="Projects"
                  icon={FolderKanban}
                  rows={[
                    ['Published projects', d.projects.published],
                    ['Project requests', d.projects.requests],
                    ['Requests pending', d.projects.requestsPending],
                    ['Requests approved', d.projects.requestsApproved],
                  ]}
                />
                <Breakdown
                  title="Partnerships"
                  icon={Handshake}
                  rows={[
                    ['Active partners', d.partnerships.activePartners],
                    ['Applications', d.partnerships.applications],
                    ['Pending', d.partnerships.pending],
                    ['Approved', d.partnerships.approved],
                  ]}
                />
                <Breakdown
                  title="Staff accounts"
                  icon={Users}
                  rows={[
                    ['Active accounts', d.staff.total],
                    ['Super admins', d.staff.superAdmins],
                    ['Admins', d.staff.admins],
                  ]}
                />
              </div>

              <section className="bg-white rounded-xl border border-gray-200 p-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-3">
                  <GraduationCap size={16} className="text-[#004fa2]" /> Courses with the most applications
                </h2>
                {d.training.topCourses.length === 0 ? (
                  <p className="text-sm text-gray-500">No course applications yet.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs uppercase text-gray-500 border-b border-gray-100">
                        <th className="py-2 pr-2">Course</th>
                        <th className="py-2 px-2 text-right">Applications</th>
                        <th className="py-2 pl-2 text-right">Approved</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {d.training.topCourses.map((c) => (
                        <tr key={c.id}>
                          <td className="py-2 pr-2 font-medium text-gray-900">{c.title}</td>
                          <td className="py-2 px-2 text-right">{c.applications}</td>
                          <td className="py-2 pl-2 text-right">{c.approved}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </>
          )}
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default AnalyticsPage;
