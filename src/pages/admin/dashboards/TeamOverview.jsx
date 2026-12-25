/**
 * Team part of the dashboard (every admin except super admins): a blue team card with the team's own pictures,
 * then charts, picture grids and lists for each area the admin may open. Real data only.
 */
import React, { useMemo } from 'react';
import {
  BookOpen, Briefcase, Camera, Code2, FileText, FolderKanban, GraduationCap, Handshake, Images, Inbox, Laptop, Users,
} from 'lucide-react';
import {
  InboxPreviewCard, MonthlyCountCard, PictureGridCard, PictureListCard, RankedBarsCard, StageSplitCard, TeamHeroCard,
} from '../../../components/admin/dashboard/overview/TeamCards';
import { deadlineText, imageOf, monthlyCounts, rankByCount, requestStages, requestStagesFromCounts, topBy } from '../../../utils/dashboardOverview';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const isLive = (x) => ['active', 'published'].includes(String(x?.status || '').toLowerCase());
const thisMonth = (series) => series[series.length - 1]?.count || 0;
const courseOf = (e) => e?.course?.title || e?.courseTitle || e?.courseName || e?.trainingTitle || null;
const jobOf = (a) => a?.job?.title || a?.jobTitle || null;

/** Show whole rows of three: 6, 3, or fewer when there are only one or two. */
const fullRows = (n) => (n >= 6 ? 6 : n >= 3 ? 3 : n);

const Row = ({ children }) => <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">{children}</div>;
const Col = ({ span, children }) => <div className={span === 12 ? 'lg:col-span-12' : span === 7 ? 'lg:col-span-7' : span === 6 ? 'lg:col-span-6' : 'lg:col-span-5'}>{children}</div>;

const TeamOverview = ({ stats = {}, lists = {}, trends = {}, can, team, afterHero = null }) => {
  const enrollments = lists.enrollments || [];
  const courses = lists.courses || [];
  const articles = lists.articles || [];
  const albums = lists.albums || [];
  const projects = lists.projects || [];
  const jobApps = lists.jobApplications || [];
  const inquiries = lists.inquiries || [];
  const requests = lists.projectRequests || [];
  const jobs = lists.activeJobs || [];

  // Monthly trends and full-history rankings come from the server (C-098 follow-up), computed
  // over every row rather than just the recent-rows preview the lists above now hold. A missing
  // trend (no permission for that module, or the call failed) falls back to computing it
  // client-side over whatever preview rows are on hand, rather than showing an empty chart.
  const enrollmentsTrend = trends.enrollments;
  const jobApplicationsTrend = trends.jobApplications;
  const projectRequestsTrend = trends.projectRequests;
  const articlesTrend = trends.articles;

  const series = useMemo(() => ({
    enrollments: enrollmentsTrend?.monthly || monthlyCounts(enrollments),
    articles: articlesTrend?.monthly || monthlyCounts(articles.filter((a) => a.publishedAt || isLive(a)), (a) => a.publishedAt || a.createdAt),
    jobApps: jobApplicationsTrend?.monthly || monthlyCounts(jobApps),
    requests: projectRequestsTrend?.monthly || monthlyCounts(requests),
  }), [enrollmentsTrend, articlesTrend, jobApplicationsTrend, projectRequestsTrend, enrollments, articles, jobApps, requests]);

  // The team card follows the admin's main area.
  let hero = null;
  if (can('enrollments') || can('training_courses')) {
    hero = {
      team: team || 'Training team',
      figureLabel: 'Course applications this month', figure: thisMonth(series.enrollments),
      note: can('enrollments') ? `${stats.enrollments?.pending || 0} waiting for review` : `${stats.liveCourses || 0} courses live on the website`,
      stats: [
        { icon: GraduationCap, value: stats.enrollments?.total, label: 'Course applications' },
        { icon: BookOpen, value: stats.liveCourses, label: 'Live courses' },
        { icon: Users, value: stats.enrollments?.approved, label: 'Approved students' },
      ],
      linkTo: can('enrollments') ? { to: '/admin/course-applications', label: 'Review applications' } : { to: '/admin/training', label: 'Open courses' },
    };
  } else if (can('blog_articles') || can('gallery') || can('content')) {
    hero = {
      team: team || 'Media team',
      figureLabel: can('blog_articles') ? 'Articles published this month' : 'Gallery albums',
      figure: can('blog_articles') ? thisMonth(series.articles) : stats.totalAlbums,
      note: can('blog_articles') ? `${stats.draftArticles || 0} drafts waiting to be published` : null,
      stats: [
        { icon: FileText, value: stats.totalArticles, label: 'Blog articles' },
        { icon: Images, value: stats.totalAlbums, label: 'Gallery albums' },
        { icon: Camera, value: stats.newsletterSubscribers, label: 'Newsletter subscribers' },
      ],
      linkTo: can('blog_articles') ? { to: '/admin/blog', label: 'Open the blog' } : { to: '/admin/gallery', label: 'Open the gallery' },
    };
  } else if (can('job_applications') || can('jobs') || can('messages') || can('partnerships')) {
    hero = {
      team: team || 'Careers and partnerships',
      figureLabel: can('job_applications') ? 'Job applications this month' : 'Unread messages',
      figure: can('job_applications') ? thisMonth(series.jobApps) : stats.unreadInquiries,
      note: [can('job_applications') && `${stats.pendingApplications || 0} to review`, can('messages') && `${stats.unreadInquiries || 0} unread messages`].filter(Boolean).join(' · ') || null,
      stats: [
        can('jobs') && { icon: Briefcase, value: stats.activeJobs, label: 'Open jobs' },
        can('partnerships') && { icon: Handshake, value: stats.totalPartnerships, label: 'Partnership requests' },
        can('messages') && { icon: Inbox, value: stats.unreadInquiries, label: 'Unread messages' },
        can('job_applications') && { icon: Users, value: stats.totalApplications, label: 'Job applications' },
      ].filter(Boolean).slice(0, 3),
      linkTo: can('job_applications') ? { to: '/admin/jobs', label: 'Review applications' } : { to: '/admin/contact-inquiries', label: 'Open the inbox' },
    };
  } else if (can('projects')) {
    hero = {
      team: team || 'Software team',
      figureLabel: 'Project requests this month', figure: thisMonth(series.requests),
      note: `${stats.pendingProjectRequests || 0} new requests waiting`,
      stats: [
        { icon: FolderKanban, value: stats.totalProjectRequests, label: 'Project requests' },
        { icon: Code2, value: stats.publishedProjects, label: 'Published projects' },
        { icon: Laptop, value: stats.pendingProjectRequests, label: 'New requests' },
      ],
      linkTo: { to: '/admin/project-requests', label: 'Open requests' },
    };
  }

  // Per-course/per-job application counts for the badges on upcomingCourses/jobs below: from the
  // server's full-history byCourse/byJob counts when available (covers every course/job, not just
  // a top-N), falling back to counting the preview rows on hand.
  const appsByCourse = useMemo(() => {
    const m = new Map();
    if (enrollmentsTrend?.byCourse) {
      enrollmentsTrend.byCourse.forEach((c) => { if (c.courseTitle) m.set(c.courseTitle, (m.get(c.courseTitle) || 0) + c.count); });
    } else {
      enrollments.forEach((e) => { const t = courseOf(e); if (t) m.set(t, (m.get(t) || 0) + 1); });
    }
    return m;
  }, [enrollmentsTrend, enrollments]);
  const appsByJob = useMemo(() => {
    const m = new Map();
    if (jobApplicationsTrend?.byJob) {
      jobApplicationsTrend.byJob.forEach((j) => { if (j.jobId) m.set(j.jobId, (m.get(j.jobId) || 0) + j.count); });
    } else {
      jobApps.forEach((a) => { const id = a.jobId || a.job?.id; if (id) m.set(id, (m.get(id) || 0) + 1); });
    }
    return m;
  }, [jobApplicationsTrend, jobApps]);

  const upcomingCourses = [...courses]
    .sort((a, b) => (isLive(b) - isLive(a)) || (new Date(a.applicationDeadline || 8.64e15) - new Date(b.applicationDeadline || 8.64e15)))
    .slice(0, 6);
  const newest = (items, dateOf = (x) => x.createdAt) => [...items].sort((a, b) => new Date(dateOf(b) || 0) - new Date(dateOf(a) || 0));

  return (
    <div className="space-y-5">
      {hero && <TeamHeroCard {...hero} />}
      {afterHero}

      {can('enrollments') && (
        <Row>
          <Col span={7}><MonthlyCountCard title="Course applications" subtitle="New applications per month" series={series.enrollments} linkTo="/admin/course-applications" /></Col>
          <Col span={5}><RankedBarsCard title="Most applied courses" subtitle="All applications so far" rows={enrollmentsTrend?.byCourse ? rankByCount(enrollmentsTrend.byCourse, (c) => c.courseTitle) : topBy(enrollments, courseOf)} linkTo="/admin/course-applications" empty="No applications yet." /></Col>
        </Row>
      )}

      {can('training_courses') && (
        <PictureGridCard
          title="Courses"
          wide
          subtitle="Live courses first, nearest deadline first"
          linkTo="/admin/training"
          icon={GraduationCap}
          empty="No courses yet."
          items={upcomingCourses.map((c) => ({
            key: c.id, to: `/admin/training/view/${c.id}`, src: imageOf(c), title: c.title,
            meta: [isLive(c) ? deadlineText(c.applicationDeadline) : 'Not live', can('enrollments') ? `${appsByCourse.get(c.title) || 0} applications` : null].filter(Boolean).join(' · '),
          }))}
        />
      )}

      {can('blog_articles') && (
        <Row>
          <Col span={7}>
            <PictureListCard
              title="Recent articles" subtitle="Newest changes first" linkTo="/admin/blog" icon={FileText} empty="No articles yet."
              rows={newest(articles, (a) => a.updatedAt || a.publishedAt || a.createdAt).slice(0, 5).map((a) => ({
                key: a.id, to: `/admin/blog/edit/${a.id}`, src: imageOf(a), title: a.title || 'Untitled article',
                meta: a.publishedAt ? `Published ${fmtDate(a.publishedAt)}` : `Updated ${fmtDate(a.updatedAt || a.createdAt)}`,
                pill: isLive(a) ? { label: 'Published', tone: 'green' } : { label: 'Draft', tone: 'amber' },
              }))}
            />
          </Col>
          <Col span={5}><MonthlyCountCard title="Articles published" subtitle="Per month" series={series.articles} linkTo="/admin/blog" /></Col>
        </Row>
      )}

      {can('gallery') && (
        <PictureGridCard
          wide
          title="Latest gallery" subtitle="Newest albums" linkTo="/admin/gallery" icon={Images} empty="No albums yet."
          items={newest(albums).slice(0, 6).map((g) => ({
            key: g.id, to: `/admin/gallery/edit/${g.id}`, src: imageOf(g), title: g.title || 'Untitled album',
            meta: `${isLive(g) ? 'Published' : 'Draft'} · ${fmtDate(g.createdAt)}`,
          }))}
        />
      )}

      {can('job_applications') && (
        <Row>
          <Col span={7}><MonthlyCountCard title="Job applications" subtitle="New applications per month" series={series.jobApps} linkTo="/admin/jobs" /></Col>
          <Col span={5}><RankedBarsCard title="Applicants per job" subtitle="All applications so far" rows={jobApplicationsTrend?.byJob ? rankByCount(jobApplicationsTrend.byJob, (j) => j.jobTitle) : topBy(jobApps, jobOf)} linkTo="/admin/jobs" empty="No applications yet." /></Col>
        </Row>
      )}

      {(can('jobs') || can('messages')) && (
        <Row>
          {can('jobs') && (
            <Col span={can('messages') ? 6 : 12}>
              <PictureListCard
                title="Open jobs" subtitle="On the website now" linkTo="/admin/jobs" icon={Briefcase} empty="No open jobs."
                rows={newest(jobs).slice(0, 5).map((j) => ({
                  key: j.id, to: `/admin/jobs/${j.id}`, src: null, title: j.title,
                  meta: [j.department, j.type, j.location].filter(Boolean).join(' · ') || 'Job listing',
                  pill: can('job_applications') ? { label: `${appsByJob.get(j.id) || 0} applicants`, tone: 'blue' } : null,
                }))}
              />
            </Col>
          )}
          {can('messages') && (
            <Col span={can('jobs') ? 6 : 12}>
              <InboxPreviewCard
                linkTo="/admin/contact-inquiries"
                rows={newest(inquiries).slice(0, 5).map((m) => ({ key: m.id, name: m.fullName || m.name || 'Unknown', subject: m.subject || 'No subject', date: m.createdAt }))}
              />
            </Col>
          )}
        </Row>
      )}

      {can('projects') && (
        <Row>
          <Col span={7}>
            <PictureGridCard
              title="Portfolio" subtitle="Projects on the website" linkTo="/admin/projects" icon={FolderKanban} empty="No projects yet."
              items={[...projects].sort((a, b) => isLive(b) - isLive(a)).slice(0, fullRows(projects.length)).map((p) => ({
                key: p.id, to: `/admin/projects/${p.id}`, src: imageOf(p), title: p.title || 'Untitled project',
                meta: [isLive(p) ? 'Published' : 'Draft', p.clientName].filter(Boolean).join(' · '),
              }))}
            />
          </Col>
          <Col span={5}><StageSplitCard title="Project requests" subtitle="By stage" stages={projectRequestsTrend?.byStatus ? requestStagesFromCounts(projectRequestsTrend.byStatus) : requestStages(requests)} linkTo="/admin/project-requests" /></Col>
        </Row>
      )}
    </div>
  );
};

export default TeamOverview;
