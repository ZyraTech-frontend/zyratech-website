/**
 * Admin dashboard - one clean overview for every admin.
 * Each section shows only when this admin may see it (useAdminAccess, D-023); the server still checks.
 * Real figures only: anything the API does not give is hidden, never made up.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  BookOpen, Briefcase, CalendarDays, FileText, FolderKanban, GraduationCap, Handshake, Images, Inbox, Mail, RefreshCw,
} from 'lucide-react';

import dashboardService from '../../../services/dashboardService';
import { useAdminAccess } from '../../../hooks/useAdminAccess';
import { DelayedSkeleton, ErrorState, SkeletonBox } from '../../../components/states';
import {
  AttentionCard, CountTile, RecentActivityCard, ShortcutsCard, RecentPaymentsCard, RevenueHeroCard,
  RevenueSourcesCard, RevenueTrendCard, ThisMonthCard,
} from '../../../components/admin/dashboard/overview/OverviewCards';
import { attentionItems, greetingFor, monthOverMonth, recentPayments, teamLabel } from '../../../utils/dashboardOverview';
import { flatItems, visibleNav } from '../../../components/admin/layout/adminNav';
import PageIntro from '../../../components/admin/layout/PageIntro';
import TeamOverview from './TeamOverview';
import { ROLE_PRESETS } from '../../../utils/adminAccess';

const OverviewSkeleton = () => (
  <div className="space-y-5" role="status" aria-busy="true">
    <span className="sr-only">Loading the dashboard…</span>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <SkeletonBox className="lg:col-span-4 h-72 rounded-3xl" />
      <SkeletonBox className="lg:col-span-5 h-72 rounded-3xl" />
      <SkeletonBox className="lg:col-span-3 h-72 rounded-3xl" />
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
      {[0, 1, 2, 3].map((i) => <SkeletonBox key={i} className="h-36 rounded-3xl" />)}
    </div>
    <SkeletonBox className="h-72 rounded-3xl" />
  </div>
);

const AdminOverview = ({ user: propUser }) => {
  const authUser = useSelector((state) => state.auth.user);
  const user = authUser || propUser;
  const access = useAdminAccess();
  const { can, canPath, isSuper } = access;
  const seesMoney = can('transactions');

  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [d, a] = await Promise.all([
        dashboardService.getDashboardData(access),
        seesMoney ? dashboardService.getAnalyticsDashboard() : Promise.resolve(null),
      ]);
      setData(d);
      setAnalytics(a);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [access, seesMoney]);

  useEffect(() => { load(); }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const stats = data?.stats || {};
  const firstName = user?.firstName || user?.name?.split(' ')[0] || 'Admin';
  const today = new Date();
  const mom = monthOverMonth(analytics?.monthlyTrend);
  const payments = useMemo(() => recentPayments(data?.recentPayments, 6), [data]);
  const attention = useMemo(() => attentionItems(stats, can), [stats, can]);
  const refunds = data?.refundData
    ? { amount: data.refundData.totalRefundAmount || 0, count: data.refundData.totalRefunds || 0, pending: data.refundData.pendingRefunds || 0 }
    : null;

  // Count tiles: only real counts, only for sections this admin may open, most useful first for their role.
  const TILE = {
    enrollments: { label: 'Course applications', value: stats.enrollments?.total, sub: `${stats.enrollments?.pending || 0} to review · ${stats.enrollments?.approved || 0} approved`, icon: GraduationCap, to: '/admin/course-applications' },
    courses: { label: 'Courses', value: stats.totalCourses, sub: `${stats.liveCourses || 0} live on the website`, icon: BookOpen, to: '/admin/training' },
    jobApps: { label: 'Job applications', value: stats.totalApplications, sub: `${stats.pendingApplications || 0} to review`, icon: FileText, to: '/admin/jobs' },
    jobs: { label: 'Open job listings', value: stats.activeJobs, sub: null, icon: Briefcase, to: '/admin/jobs' },
    requests: { label: 'Project requests', value: stats.totalProjectRequests, sub: `${stats.pendingProjectRequests || 0} new`, icon: FolderKanban, to: '/admin/project-requests' },
    projects: { label: 'Portfolio projects', value: stats.totalProjects, sub: `${stats.publishedProjects || 0} published`, icon: FolderKanban, to: '/admin/projects' },
    partnerships: { label: 'Partnership requests', value: stats.totalPartnerships, sub: `${stats.pendingPartnerships || 0} waiting`, icon: Handshake, to: '/admin/partnerships' },
    messages: { label: 'Unread messages', value: stats.unreadInquiries, sub: 'From the contact form', icon: Inbox, to: '/admin/contact-inquiries' },
    articles: { label: 'Blog articles', value: stats.totalArticles, sub: `${stats.draftArticles || 0} drafts`, icon: FileText, to: '/admin/blog' },
    albums: { label: 'Gallery albums', value: stats.totalAlbums, sub: null, icon: Images, to: '/admin/gallery' },
    subscribers: { label: 'Newsletter subscribers', value: stats.newsletterSubscribers, sub: null, icon: Mail, to: '/admin/newsletter' },
  };
  const allowedTile = {
    enrollments: can('enrollments'), courses: can('training_courses'), jobApps: can('job_applications'), jobs: can('jobs'),
    requests: can('projects'), projects: can('projects'), partnerships: can('partnerships'), messages: can('messages'),
    articles: can('blog_articles'), albums: can('gallery'), subscribers: can('content'),
  };
  const tileOrder = isSuper
    ? ['enrollments', 'jobApps', 'requests', 'partnerships']
    : ['enrollments', 'courses', 'jobApps', 'jobs', 'partnerships', 'messages', 'requests', 'projects', 'articles', 'albums', 'subscribers'];
  const tiles = tileOrder.filter((k) => allowedTile[k]).slice(0, 4).map((k) => TILE[k]);

  // Shortcuts to every page this admin may open (not for super admins: they have every section in the rail).
  const shortcuts = useMemo(
    () => (isSuper ? [] : flatItems(visibleNav(canPath)).filter((i) => i.to !== '/admin/dashboard')),
    [isSuper, canPath],
  );

  const tilesGrid = tiles.length > 0 ? (
    <div className={`grid grid-cols-2 ${tiles.length >= 4 ? 'lg:grid-cols-4' : tiles.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-5`}>
      {tiles.map((t) => <CountTile key={t.label} {...t} />)}
    </div>
  ) : null;
  const hasSections = isSuper || seesMoney || tiles.length > 0 || shortcuts.length > 0;
  const analyticsFailed = !!analytics?.failed;

  return (
    <div className="max-w-[1480px] mx-auto pb-10">
      {/* Greeting - sits above the section rail, like the reference */}
      <PageIntro>
        <div className="max-w-[1480px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1 pb-6">
          <h1 className="text-[34px] sm:text-[44px] leading-[1.1] font-medium text-gray-900 tracking-[-0.02em]">
            Welcome back, <span className="font-normal text-gray-400">{firstName}</span>
          </h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden md:inline text-sm text-gray-400 mr-1">{greetingFor(today)}</span>
            <span className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2.5 text-sm text-gray-700 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
              <CalendarDays size={15} className="text-gray-500" aria-hidden="true" />
              {today.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-800 rounded-full px-4 py-2.5 text-sm font-medium shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors disabled:opacity-60"
            >
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
              Refresh
            </button>
          </div>
        </div>
      </PageIntro>

      {loading ? (
        <DelayedSkeleton><OverviewSkeleton /></DelayedSkeleton>
      ) : error ? (
        <div className="bg-white rounded-3xl">
          <ErrorState error={error} onRetry={() => { setLoading(true); load(); }} />
        </div>
      ) : (
        <div className="space-y-5">
          {seesMoney && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 space-y-5">
                <RevenueHeroCard
                  total={analytics?.totalRevenue ?? stats.totalRevenue}
                  paidCount={analytics?.metrics?.successfulPayments ?? stats.completedPayments}
                  failed={analyticsFailed}
                  linkTo="/admin/payments"
                />
                <ThisMonthCard thisMonth={mom.thisMonth} pct={mom.pct} failed={analyticsFailed} />
              </div>
              <div className="lg:col-span-5">
                <RevenueTrendCard
                  trend={analytics?.monthlyTrend}
                  failed={analyticsFailed}
                  linkTo={canPath('/admin/analytics') ? '/admin/analytics' : null}
                />
              </div>
              <div className="lg:col-span-3">
                <RevenueSourcesCard bySource={analytics?.revenueBySource} refunds={refunds} failed={analyticsFailed} linkTo="/admin/payments" />
              </div>
            </div>
          )}

          {isSuper
            ? tilesGrid
            : <TeamOverview stats={stats} lists={data?.lists} can={can} team={teamLabel(user, ROLE_PRESETS) ? `${teamLabel(user, ROLE_PRESETS)} team` : null} afterHero={tilesGrid} />}

          {isSuper || seesMoney ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8">
                {seesMoney
                  ? <RecentPaymentsCard rows={payments} linkTo="/admin/payments" />
                  : <RecentActivityCard items={(data?.recentActivity || []).slice(0, 6)} />}
              </div>
              <div className="lg:col-span-4">
                <AttentionCard items={attention} />
              </div>
            </div>
          ) : hasSections && (
            // Teams: their own charts and lists above already show what came in, so no separate activity feed.
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4"><AttentionCard items={attention} /></div>
              <div className="lg:col-span-8">{shortcuts.length > 0 && <ShortcutsCard items={shortcuts} />}</div>
            </div>
          )}

          {(isSuper || seesMoney) && shortcuts.length > 0 && <ShortcutsCard items={shortcuts} />}

          {!hasSections && (
            <div className="bg-white rounded-3xl px-6 py-10 text-center">
              <p className="text-gray-800 font-medium">You don't have any sections yet.</p>
              <p className="text-sm text-gray-500 mt-1">Ask a super admin to give you access to the areas you work on.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminOverview;
