/**
 * Dashboard Service - Fixed based on backend team guidance
 * Using direct axios calls to correct endpoints
 * All endpoints return: { success, data: { data: [...], pagination: {...} } }
 */

import api from './api';

// Helper: Generate pending actions from various sources
const getPendingActions = (payments, inquiries, enrollments, users, jobApplications, partnerships, projectRequests, newsletterSubscriptions, counts = {}) => {
  const actions = [];

  // Count pending items by category. Users/inquiries/partnerships/newsletter are now fetched as a
  // small preview page (C-098), so their real counts come from `counts` (the server's
  // pagination.total for each) when the caller supplies them, not from these arrays' length.
  const notSubmittedKycCount = counts.notSubmittedKyc ?? (Array.isArray(users) ? users.length : 0);

  const pendingPaymentsCount = Array.isArray(payments)
    ? payments.filter(p => p.status === 'pending').length
    : 0;

  const pendingJobAppsCount = counts.pendingJobApps ?? (Array.isArray(jobApplications)
    ? jobApplications.filter(app => app.status === 'pending').length
    : 0);

  const pendingInquiriesCount = counts.contactInquiries ?? (Array.isArray(inquiries) ? inquiries.length : 0);

  const pendingEnrollmentsCount = counts.pendingEnrollments ?? (Array.isArray(enrollments)
    ? enrollments.filter(e => e.status === 'pending').length
    : 0);

  const pendingPartnershipsCount = counts.pendingPartnerships ?? (Array.isArray(partnerships) ? partnerships.filter(p => p.status === 'pending').length : 0);

  const pendingProjectRequestsCount = counts.pendingProjectRequests ?? (Array.isArray(projectRequests)
    ? projectRequests.filter(req => req.status === 'pending').length
    : 0);

  const newsletterSubscriptionsCount = counts.newsletterSubscriptions ?? (Array.isArray(newsletterSubscriptions) ? newsletterSubscriptions.length : 0);

  // Get most recent timestamp for each category (for sorting)
  const getLatestTimestamp = (items, statusFilter = null) => {
    if (!Array.isArray(items) || items.length === 0) return null;
    const filtered = statusFilter 
      ? items.filter(item => item.status === statusFilter)
      : items;
    if (filtered.length === 0) return null;
    const timestamps = filtered
      .map(item => item.createdAt || item.submittedAt || item.appliedAt || item.kycSubmittedAt || item.updatedAt)
      .filter(t => t)
      .map(t => new Date(t));
    return timestamps.length > 0 ? Math.max(...timestamps) : null;
  };

  // Add KYC Not Submitted summary
  if (notSubmittedKycCount > 0) {
    actions.push({
      title: `KYC Not Submitted: ${notSubmittedKycCount} pending`,
      category: 'KYC',
      priority: 'high',
      time: getRelativeTime(getLatestTimestamp(users)),  // All users are not_submitted
      timestamp: getLatestTimestamp(users)
    });
  }

  // Add Pending Payments summary
  if (pendingPaymentsCount > 0) {
    actions.push({
      title: `Pending Payments: ${pendingPaymentsCount} pending`,
      category: 'Payments',
      priority: 'high',
      time: getRelativeTime(getLatestTimestamp(payments, 'pending')),
      timestamp: getLatestTimestamp(payments, 'pending')
    });
  }

  // Add Job Applications summary
  if (pendingJobAppsCount > 0) {
    actions.push({
      title: `Job Applications: ${pendingJobAppsCount} pending`,
      category: 'Applications',
      priority: 'high',
      time: getRelativeTime(getLatestTimestamp(jobApplications, 'pending')),
      timestamp: getLatestTimestamp(jobApplications, 'pending')
    });
  }

  // Add Project Requests summary
  if (pendingProjectRequestsCount > 0) {
    actions.push({
      title: `Project Requests: ${pendingProjectRequestsCount} pending`,
      category: 'Projects',
      priority: 'high',
      time: getRelativeTime(getLatestTimestamp(projectRequests, 'pending')),
      timestamp: getLatestTimestamp(projectRequests, 'pending')
    });
  }

  // Add Contact Inquiries summary
  if (pendingInquiriesCount > 0) {
    actions.push({
      title: `Contact Inquiries: ${pendingInquiriesCount} new`,
      category: 'Contact Form',
      priority: 'medium',
      time: getRelativeTime(getLatestTimestamp(inquiries)),
      timestamp: getLatestTimestamp(inquiries)
    });
  }

  // Add Enrollments summary
  if (pendingEnrollmentsCount > 0) {
    actions.push({
      title: `Course Enrollments: ${pendingEnrollmentsCount} pending`,
      category: 'Training',
      priority: 'medium',
      time: getRelativeTime(getLatestTimestamp(enrollments, 'pending')),
      timestamp: getLatestTimestamp(enrollments, 'pending')
    });
  }

  // Add Partnerships summary
  if (pendingPartnershipsCount > 0) {
    actions.push({
      title: `Partnership Applications: ${pendingPartnershipsCount} pending`,
      category: 'Partnerships',
      priority: 'medium',
      time: getRelativeTime(getLatestTimestamp(partnerships, 'pending')),
      timestamp: getLatestTimestamp(partnerships, 'pending')
    });
  }

  // Add Newsletter Subscriptions summary
  if (newsletterSubscriptionsCount > 0) {
    actions.push({
      title: `Newsletter Subscriptions: ${newsletterSubscriptionsCount} new`,
      category: 'Newsletter',
      priority: 'low',
      time: getRelativeTime(getLatestTimestamp(newsletterSubscriptions)),
      timestamp: getLatestTimestamp(newsletterSubscriptions)
    });
  }

  // Sort by priority (high first) then by timestamp (most recent first)
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return actions
    .filter(a => a.timestamp)
    .sort((a, b) => {
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return new Date(b.timestamp) - new Date(a.timestamp);
    });
};

// Helper: Format relative time
const getRelativeTime = (timestamp) => {
  if (!timestamp) return 'Just now';
  
  const now = new Date();
  const time = new Date(timestamp);
  const diffMs = now - time;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} mins ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return time.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// Helper: Enhanced recent activity with mixed event types
const getRecentActivity = (payments, inquiries, enrollments, users, more = {}) => {
  const activities = [];
  const add = (list, type, title, describe, who) => {
    if (!Array.isArray(list)) return;
    list.slice(0, 5).forEach((x) => activities.push({
      type, title, description: describe(x), user: who(x),
      timestamp: x.createdAt || x.submittedAt || x.updatedAt, status: x.status,
    }));
  };
  add(more.jobApplications, 'job', 'New job application',
    (x) => x.jobTitle || x.job?.title || 'Job application', (x) => x.fullName || x.name || [x.firstName, x.lastName].filter(Boolean).join(' ') || x.email || 'Unknown');
  add(more.projectRequests, 'project', 'New project request',
    (x) => x.projectTitle || x.title || x.projectType || 'Project request', (x) => x.fullName || x.name || x.companyName || x.email || 'Unknown');
  add(more.partnerships, 'partnership', 'New partnership request',
    (x) => x.organizationName || x.companyName || x.organization || 'Partnership', (x) => x.contactName || x.fullName || x.name || x.email || 'Unknown');
  if (Array.isArray(more.articles)) {
    more.articles.slice(0, 5).forEach((a) => activities.push({
      type: 'article', title: String(a.status || '').toLowerCase() === 'draft' ? 'Blog draft updated' : 'Blog article updated',
      description: a.title || 'Blog article', user: a.authorName || a.author?.name || a.title || 'Blog',
      timestamp: a.updatedAt || a.publishedAt || a.createdAt, status: a.status,
    }));
  }
  
  // Add payment activities
  if (Array.isArray(payments)) {
    payments.slice(0, 5).forEach(payment => {
      activities.push({
        type: 'payment',
        title: `Payment received: GHS ${payment.amount || 0}`,
        description: payment.courseName || payment.description || 'Payment processed',
        user: payment.userName || payment.payerName || 'Unknown',
        timestamp: payment.createdAt || payment.paidAt,
        status: payment.status
      });
    });
  }
  
  // Add inquiry activities
  if (Array.isArray(inquiries)) {
    inquiries.slice(0, 5).forEach(inquiry => {
      activities.push({
        type: 'inquiry',
        title: 'New contact form submission',
        description: inquiry.subject || 'General inquiry',
        user: inquiry.name || inquiry.email || 'Unknown',
        timestamp: inquiry.createdAt || inquiry.submittedAt,
        status: inquiry.status || 'pending'
      });
    });
  }
  
  // Add enrollment activities
  if (Array.isArray(enrollments)) {
    enrollments.slice(0, 5).forEach(enrollment => {
      activities.push({
        type: 'enrollment',
        title: 'Enrollment application received',
        description: enrollment.courseName || enrollment.trainingTitle || 'Training program',
        user: enrollment.userName || enrollment.applicantName || enrollment.fullName || 'Unknown',
        timestamp: enrollment.createdAt || enrollment.submittedAt,
        status: enrollment.status
      });
    });
  }
  
  // Add user registration activities
  if (Array.isArray(users)) {
    users.slice(0, 5).forEach(user => {
      if (user.createdAt) {
        activities.push({
          type: 'user',
          title: 'New user registered',
          description: user.email || 'User account created',
          user: user.name || user.firstName || user.email || 'Unknown',
          timestamp: user.createdAt,
          status: user.kycStatus || user.verificationStatus || 'pending'
        });
      }
    });
  }
  
  // Sort by timestamp descending and return top 10
  return activities
    .filter(a => a.timestamp)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 10);
};

// Helper: Revenue chart data for last 6 months
const getRevenueChart = (payments) => {
  const months = [];
  const now = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      month: date.toLocaleString('default', { month: 'short' }),
      revenue: 0
    });
  }
  
  if (Array.isArray(payments)) {
    payments.forEach(payment => {
      if (payment.status === 'completed' || payment.status === 'success' || payment.status === 'paid') {
        const paymentDate = new Date(payment.createdAt || payment.paidAt);
        const monthDiff = (now.getFullYear() - paymentDate.getFullYear()) * 12 
                        + (now.getMonth() - paymentDate.getMonth());
        
        if (monthDiff >= 0 && monthDiff < 6) {
          const index = 5 - monthDiff;
          months[index].revenue += parseFloat(payment.amount) || 0;
        }
      }
    });
  }
  
  return months;
};

// Main service function using CORRECT endpoints per backend team guidance
// Only ask the server for the sections this admin may see (D-023). A skipped call counts as "no data".
const gated = (access, key, call) =>
  (!access || access.can(key)) ? call() : Promise.reject(new Error('NO_ACCESS'));

const getDashboardData = async (access = null) => {
  try {
    
    // ? CORRECT: Using direct axios calls to proper endpoints
    // Backend confirmed ALL endpoints return: { success, data: { data: [...], pagination: {...} } }
    // A handful of these only ever needed a COUNT, not up to 1000 full rows (C-098): the backend
    // already returns pagination.total on every list call, so a small page gets the same number
    // at a fraction of the payload. Enrollments, job applications and project requests also now
    // fetch only a small preview (recent rows) - their monthly charts and
    // "most applied"/"applicants per job" rankings come from the new /trends endpoints below
    // instead (C-098 follow-up), which aggregate server-side over the full history without ever
    // sending the rows themselves to the browser.
    const PREVIEW_LIMIT = 20;

    const [
      usersRes,
      jobApplicationsRes,
      jobApplicationsPendingRes,
      activeJobsRes,
      contactInquiriesRes,
      transactionsRes,
      enrollmentsRes,
      enrollmentsPendingRes,
      enrollmentsApprovedRes,
      projectRequestsRes,
      projectRequestsPendingRes,
      newsletterSubscriptionsRes,
      partnershipsRes,
      partnershipsPendingRes,
      partnershipsApprovedRes,
      coursesRes,
      blogRes,
      galleryRes,
      projectsRes,
      enrollmentsTrendsRes,
      jobApplicationsTrendsRes,
      projectRequestsTrendsRes,
      blogArticlesTrendsRes
    ] = await Promise.allSettled([
      // 1. Users (for KYC count) - NOT SUBMITTED (haven't submitted KYC docs yet). The count comes
      // from pagination.total below, not from this array's length, so a small page is enough.
      gated(access, 'super', () => api.get('/admin/users', { params: { kycStatus: 'not_submitted', limit: PREVIEW_LIMIT } })),

      // 2. Job Applications (NOT /admin/jobs!) - this is the CORRECT endpoint. Preview rows only
      // (C-098); the pending count comes from the probe below, and the "applicants per job"
      // ranking plus the monthly chart come from jobApplicationsTrendsRes.
      gated(access, 'job_applications', () => api.get('/admin/job-applications', { params: { limit: PREVIEW_LIMIT } })),
      gated(access, 'job_applications', () => api.get('/admin/job-applications', { params: { status: 'pending', limit: 1 } })),

      // 3. Active Jobs (for "from X active jobs" count) - already status-filtered, so
      // pagination.total is the count; a small page is enough for the "open jobs" preview.
      gated(access, 'jobs', () => api.get('/admin/jobs', { params: { status: 'active', limit: PREVIEW_LIMIT } })),

      // 4. Contact Inquiries - NEW (backend says: 'pending' doesn't exist, use 'new'). Same as
      // above: already status-filtered, pagination.total is the count.
      gated(access, 'messages', () => api.get('/admin/contact-inquiries', { params: { status: 'new', limit: PREVIEW_LIMIT } })),

      // 5. Transactions (payments)
      gated(access, 'transactions', () => api.get('/admin/transactions', { params: { limit: 1000 } })),

      // 6. Enrollments (training applications) - preview rows only (C-098); the pending/approved
      // breakdown comes from the two probes below (same pattern as partnerships), and the
      // "most applied courses" ranking plus the monthly chart come from enrollmentsTrendsRes.
      gated(access, 'enrollments', () => api.get('/admin/enrollments', { params: { limit: PREVIEW_LIMIT } })),
      gated(access, 'enrollments', () => api.get('/admin/enrollments', { params: { status: 'pending', limit: 1 } })),
      gated(access, 'enrollments', () => api.get('/admin/enrollments', { params: { status: 'approved', limit: 1 } })),

      // 7. Project Requests - preview rows only (C-098); pending count from the probe below.
      gated(access, 'projects', () => api.get('/admin/project-requests', { params: { limit: PREVIEW_LIMIT } })),
      gated(access, 'projects', () => api.get('/admin/project-requests', { params: { status: 'pending', limit: 1 } })),

      // 8. Newsletter Subscriptions - count is pagination.total, not the array length.
      gated(access, 'content', () => api.get('/admin/newsletter/', { params: { limit: PREVIEW_LIMIT } })),

      // 9. Partnerships - preview rows only; the pending/approved breakdown comes from the two
      // status-filtered probes below (limit:1, we only read their pagination.total).
      gated(access, 'partnerships', () => api.get('/admin/partnerships', { params: { limit: PREVIEW_LIMIT } })),
      gated(access, 'partnerships', () => api.get('/admin/partnerships', { params: { status: 'pending', limit: 1 } })),
      gated(access, 'partnerships', () => api.get('/admin/partnerships', { params: { status: 'approved', limit: 1 } })),

      // 10-13. Content counts for the admins who look after them
      gated(access, 'training_courses', () => api.get('/admin/training-courses', { params: { limit: 500 } })),
      gated(access, 'blog_articles', () => api.get('/admin/blog/articles', { params: { limit: 500 } })),
      gated(access, 'gallery', () => api.get('/admin/gallery/albums', { params: { page: 1, limit: PREVIEW_LIMIT } })),
      gated(access, 'projects', () => api.get('/admin/projects', { params: { limit: 500 } })),

      // 14-17. Trends (C-098 follow-up): monthly counts + rankings, aggregated server-side.
      gated(access, 'enrollments', () => api.get('/admin/enrollments/trends')),
      gated(access, 'job_applications', () => api.get('/admin/job-applications/trends')),
      gated(access, 'projects', () => api.get('/admin/project-requests/trends')),
      gated(access, 'blog_articles', () => api.get('/admin/blog/articles/trends'))
    ]);

    // Every call this admin may make failed (e.g. API down): show the error state, not zeros.
    const settled = [usersRes, jobApplicationsRes, jobApplicationsPendingRes, activeJobsRes, contactInquiriesRes,
      transactionsRes, enrollmentsRes, enrollmentsPendingRes, enrollmentsApprovedRes, projectRequestsRes, projectRequestsPendingRes,
      newsletterSubscriptionsRes, partnershipsRes, partnershipsPendingRes, partnershipsApprovedRes,
      coursesRes, blogRes, galleryRes, projectsRes, enrollmentsTrendsRes, jobApplicationsTrendsRes,
      projectRequestsTrendsRes, blogArticlesTrendsRes];
    const allowed = settled.filter((r) => !(r.status === 'rejected' && r.reason?.message === 'NO_ACCESS'));
    if (allowed.length > 0 && allowed.every((r) => r.status === 'rejected')) {
      const fatal = allowed[0].reason;
      fatal.dashboardFatal = true;
      throw fatal;
    }

    // ? CORRECT: Extract data from response.data (axios wraps backend response in .data)
    const usersData = usersRes.status === 'fulfilled' ? usersRes.value.data : null;
    const jobAppsData = jobApplicationsRes.status === 'fulfilled' ? jobApplicationsRes.value.data : null;
    const activeJobsData = activeJobsRes.status === 'fulfilled' ? activeJobsRes.value.data : null;
    const inquiriesData = contactInquiriesRes.status === 'fulfilled' ? contactInquiriesRes.value.data : null;
    const transactionsData = transactionsRes.status === 'fulfilled' ? transactionsRes.value.data : null;
    const enrollmentsData = enrollmentsRes.status === 'fulfilled' ? enrollmentsRes.value.data : null;
    const projectRequestsData = projectRequestsRes.status === 'fulfilled' ? projectRequestsRes.value.data : null;
    const newsletterSubscriptionsData = newsletterSubscriptionsRes.status === 'fulfilled' ? newsletterSubscriptionsRes.value.data : null;
    const partnershipsData = partnershipsRes.status === 'fulfilled' ? partnershipsRes.value.data : null;

    // ? CORRECT: Extract arrays from nested data.data structure
    const users = Array.isArray(usersData?.data?.data) ? usersData.data.data : [];
    const jobApplications = Array.isArray(jobAppsData?.data?.data) ? jobAppsData.data.data : [];
    const activeJobs = Array.isArray(activeJobsData?.data?.data) ? activeJobsData.data.data : [];
    const contactInquiries = Array.isArray(inquiriesData?.data?.data) ? inquiriesData.data.data : [];
    const transactions = Array.isArray(transactionsData?.data?.data) ? transactionsData.data.data : [];
    const enrollments = Array.isArray(enrollmentsData?.data?.data) ? enrollmentsData.data.data : [];
    const projectRequests = Array.isArray(projectRequestsData?.data?.data) ? projectRequestsData.data.data : [];
    const newsletterSubscriptions = Array.isArray(newsletterSubscriptionsData?.data?.data) ? newsletterSubscriptionsData.data.data : [];
    const partnerships = Array.isArray(partnershipsData?.data?.data) ? partnershipsData.data.data : [];

    // Lists whose payload is either [..] or { data: [..], pagination }
    const listOf = (res) => {
      if (res.status !== 'fulfilled') return { items: [], total: 0 };
      const payload = res.value?.data?.data;
      const items = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);
      const total = payload?.pagination?.total ?? res.value?.data?.pagination?.total ?? items.length;
      return { items, total };
    };
    const courses = listOf(coursesRes);
    const blog = listOf(blogRes);
    const gallery = listOf(galleryRes);
    const projects = listOf(projectsRes);
    // Counts for the entities now fetched as a small preview page (C-098) - pagination.total,
    // never the (now-truncated) array length.
    const activeJobsTotal = listOf(activeJobsRes).total;
    const contactInquiriesTotal = listOf(contactInquiriesRes).total;
    const partnershipsTotal = listOf(partnershipsRes).total;
    const partnershipsPendingTotal = listOf(partnershipsPendingRes).total;
    const partnershipsApprovedTotal = listOf(partnershipsApprovedRes).total;
    // Enrollments/job applications are now a small preview page too (C-098); their totals and
    // status breakdowns come from pagination.total on the main call and the two status probes
    // (same pattern as partnerships above), not from filtering the (now-truncated) array.
    const enrollmentsTotal = listOf(enrollmentsRes).total;
    const enrollmentsPendingTotal = listOf(enrollmentsPendingRes).total;
    const enrollmentsApprovedTotal = listOf(enrollmentsApprovedRes).total;
    const jobApplicationsTotal = listOf(jobApplicationsRes).total;
    const jobApplicationsPendingTotal = listOf(jobApplicationsPendingRes).total;
    const projectRequestsPendingTotal = listOf(projectRequestsPendingRes).total;
    // Trend payloads (C-098 follow-up): { monthly: [...], byCourse|byJob|byStatus: [...] }.
    const trendOf = (res) => (res.status === 'fulfilled' ? res.value?.data?.data : null) || null;
    const enrollmentsTrends = trendOf(enrollmentsTrendsRes);
    const jobApplicationsTrends = trendOf(jobApplicationsTrendsRes);
    const projectRequestsTrends = trendOf(projectRequestsTrendsRes);
    const blogArticlesTrends = trendOf(blogArticlesTrendsRes);
    // If a trend call failed (e.g. the API without these routes is still live), the charts are
    // worked out from the rows instead. A 20-row preview would give wrong numbers without any
    // sign of it, so load the full list in that case: slower, but right.
    const rowsForCharts = async (trend, res, url) => {
      const { items, total } = listOf(res);
      if (trend || total <= items.length) return items;
      try {
        return listOf({ status: 'fulfilled', value: await api.get(url, { params: { limit: 1000 } }) }).items;
      } catch {
        return items;
      }
    };
    const [enrollmentRows, jobApplicationRows, projectRequestRows] = await Promise.all([
      rowsForCharts(enrollmentsTrends, enrollmentsRes, '/admin/enrollments'),
      rowsForCharts(jobApplicationsTrends, jobApplicationsRes, '/admin/job-applications'),
      rowsForCharts(projectRequestsTrends, projectRequestsRes, '/admin/project-requests'),
    ]);
    const isLive = (x) => ['active', 'published'].includes(String(x?.status || '').toLowerCase());

    // ? CORRECT: Backend filters KYC server-side - showing NOT SUBMITTED (haven't uploaded docs)
    const notSubmittedKyc = usersData?.data?.pagination?.total || 0;  // Backend filters by kycStatus=not_submitted

    // Contact Inquiries status (already filtered to NEW on server)

    // Calculate payment metrics
    const completedPayments = transactions.filter(t => t.status === 'completed' || t.status === 'success' || t.status === 'paid');
    const pendingPayments = transactions.filter(t => t.status === 'pending');
    const refundedPayments = transactions.filter(t => t.status === 'refunded');
    const refundingPayments = transactions.filter(t => t.status === 'refunding');
    
    const totalRevenue = completedPayments.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
    const allRefundPayments = [...refundedPayments, ...refundingPayments];

    // Calculate comprehensive stats
    const stats = {
      // Payments
      totalRevenue,
      totalPayments: transactions.length,
      pendingPayments: pendingPayments.length,
      completedPayments: completedPayments.length,

      // Users - filter client-side for KYC
      totalUsers: users.length,
      activeUsers: users.filter(u => u.isActive || u.status === 'active').length,
      admins: users.filter(u => u.role === 'admin' || u.role === 'super_admin').length,
      pendingKYC: notSubmittedKyc,

      // Enrollments (C-098: totals from pagination, not the preview array's length)
      enrollments: {
        total: enrollmentsTotal,
        pending: enrollmentsPendingTotal,
        approved: enrollmentsApprovedTotal,
        rejected: Math.max(0, enrollmentsTotal - enrollmentsPendingTotal - enrollmentsApprovedTotal)
      },

      // Jobs & Applications - using CORRECT job-applications endpoint
      totalJobs: activeJobsTotal,
      activeJobs: activeJobsTotal,
      pendingApplications: jobApplicationsPendingTotal,

      // Inquiries - already filtered to pending on server
      totalInquiries: contactInquiriesTotal,
      unreadInquiries: contactInquiriesTotal, // Already filtered to pending
      resolvedInquiries: 0, // Would need separate call for resolved

      // Partnerships
      totalPartnerships: partnershipsTotal,
      pendingPartnerships: partnershipsPendingTotal,
      approvedPartnerships: partnershipsApprovedTotal,

      // Project requests and newsletter (server totals when the list was cut by the limit)
      totalProjectRequests: projectRequestsData?.data?.pagination?.total ?? projectRequests.length,
      pendingProjectRequests: projectRequestsPendingTotal,
      newsletterSubscribers: newsletterSubscriptionsData?.data?.pagination?.total ?? newsletterSubscriptions.length,

      // Jobs
      totalApplications: jobApplicationsTotal,

      // Content the team looks after
      totalCourses: courses.total,
      liveCourses: courses.items.filter(isLive).length,
      totalArticles: blog.total,
      draftArticles: blog.items.filter((a) => String(a.status || '').toLowerCase() === 'draft').length,
      totalAlbums: gallery.total,
      totalProjects: projects.total,
      publishedProjects: projects.items.filter(isLive).length
    };

    // Calculate refund statistics
    const refundData = {
      totalRefundAmount: allRefundPayments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0),
      totalRefunds: allRefundPayments.length,
      pendingRefunds: refundingPayments.length,
      processedRefunds: refundedPayments.length,
      rejectedRefunds: 0,
      refundRate: stats.totalPayments > 0 ? (allRefundPayments.length / stats.totalPayments) * 100 : 0,
      recentRefunds: allRefundPayments
        .sort((a, b) => new Date(b.refundedAt || b.updatedAt) - new Date(a.refundedAt || a.updatedAt))
        .slice(0, 5)
        .map(p => ({
          reference: p.reference,  // Add reference for navigation
          userName: p.studentName || p.userName || p.payerName || 'Unknown',
          courseTitle: p.courseTitle || p.projectTitle || 'N/A',
          amount: parseFloat(p.amount) || 0,
          reason: p.refundReason || p.cancellationReason || p.processingNotes || 'Refund requested',
          refundedAt: p.refundedAt || p.refundInitiatedAt || p.updatedAt || p.paidAt,
          status: p.status
        })),
      topCancellationReasons: (() => {
        const reasonCounts = {};
        allRefundPayments.forEach(p => {
          const reason = p.refundReason || p.cancellationReason || p.processingNotes || 'No reason provided';
          reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
        });
        return Object.entries(reasonCounts)
          .map(([reason, count]) => ({ reason, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);
      })()
    };

    return {
      stats,
      recentActivity: getRecentActivity(transactions, contactInquiries, enrollments, users, {
        jobApplications, projectRequests, partnerships, articles: blog.items
      }),
      pendingActions: getPendingActions(transactions, contactInquiries, enrollments, users, jobApplications, partnerships, projectRequests, newsletterSubscriptions, {
        notSubmittedKyc,
        contactInquiries: contactInquiriesTotal,
        pendingPartnerships: partnershipsPendingTotal,
        newsletterSubscriptions: newsletterSubscriptionsData?.data?.pagination?.total ?? newsletterSubscriptions.length,
        pendingEnrollments: enrollmentsPendingTotal,
        pendingJobApps: jobApplicationsPendingTotal,
        pendingProjectRequests: projectRequestsPendingTotal,
      }),
      revenueChart: getRevenueChart(transactions),
      recentPayments: transactions,
      // Lists the team dashboards draw from (only what this admin was allowed to load) - enrollments
      // and jobApplications are now a small recent-rows preview (C-098), not the full history.
      lists: {
        courses: courses.items, articles: blog.items, albums: gallery.items, projects: projects.items,
        enrollments: enrollmentRows, jobApplications: jobApplicationRows, inquiries: contactInquiries,
        projectRequests: projectRequestRows, activeJobs
      },
      // Server-aggregated monthly trends and rankings (C-098 follow-up) - each may be null if the
      // admin lacks permission for that module or the call failed; the lists above then hold every row.
      trends: {
        enrollments: enrollmentsTrends,
        jobApplications: jobApplicationsTrends,
        projectRequests: projectRequestsTrends,
        articles: blogArticlesTrends,
      },
      refundData,
      quickActions: [
        { title: 'Pending KYC', count: stats.pendingKYC || 0, path: '/admin/users', color: '#f59e0b' },
        { title: 'Job Applications', count: stats.pendingApplications || 0, path: '/admin/jobs', color: '#3b82f6' },
        { title: 'Enrollments', count: stats.enrollments?.pending || 0, path: '/admin/course-applications', color: '#8b5cf6' },
        { title: 'Payments', count: stats.pendingPayments || 0, path: '/admin/payments', color: '#10b981' },
        { title: 'Inquiries', count: stats.unreadInquiries || 0, path: '/admin/contact-inquiries', color: '#ef4444' },
        { title: 'Partnerships', count: stats.pendingPartnerships || 0, path: '/admin/partnerships', color: '#06b6d4' }
      ]
    };
  } catch (error) {
    if (error?.dashboardFatal) throw error;
    console.error('[dashboardService] CRITICAL ERROR:', error);
    console.error('[dashboardService] Error details:', error.response?.data || error.message);
    
    // Return safe defaults
    return {
      stats: {
        totalRevenue: 0,
        totalPayments: 0,
        pendingPayments: 0,
        completedPayments: 0,
        totalUsers: 0,
        activeUsers: 0,
        admins: 0,
        pendingKYC: 0,
        enrollments: { total: 0, pending: 0, approved: 0, rejected: 0 },
        totalJobs: 0,
        activeJobs: 0,
        pendingApplications: 0,
        totalInquiries: 0,
        unreadInquiries: 0,
        resolvedInquiries: 0,
        totalPartnerships: 0,
        pendingPartnerships: 0,
        approvedPartnerships: 0
      },
      recentActivity: [],
      pendingActions: [],
      revenueChart: [],
      recentPayments: [],
      lists: {},
      trends: {},
      refundData: {},
      quickActions: []
    };
  }
};

// Analytics API - Fetch real monthly revenue data
const getAnalyticsDashboard = async () => {
  try {
    
    // Call the new analytics endpoint
    const response = await api.get('/admin/analytics/dashboard');
    
    // Extract data from response - backend returns: { success, data: { ... } }
    const analyticsData = response.data?.data || {};
    
    return {
      totalRevenue: analyticsData.totalRevenue || 0,
      monthlyTrend: Array.isArray(analyticsData.monthlyTrend) ? analyticsData.monthlyTrend : [],
      revenueBySource: analyticsData.revenueBySource || { training: 0, projects: 0 },
      metrics: analyticsData.metrics || {
        totalPayments: 0,
        successfulPayments: 0,
        failedPayments: 0,
        refundedPayments: 0,
        averageAmount: 0
      },
      growth: analyticsData.growth || {
        revenueGrowth: 0,
        paymentsGrowth: 0
      }
    };
  } catch (error) {
    console.error('[Analytics API] Error fetching analytics:', error);
    console.error('[Analytics API] Error details:', error.response?.data || error.message);
    
    // Empty values, marked as failed so the page says so instead of showing GHS 0.00 as if it were real
    return {
      failed: true,
      totalRevenue: 0,
      monthlyTrend: [],
      revenueBySource: { training: 0, projects: 0 },
      metrics: {
        totalPayments: 0,
        successfulPayments: 0,
        failedPayments: 0,
        refundedPayments: 0,
        averageAmount: 0
      },
      growth: {
        revenueGrowth: 0,
        paymentsGrowth: 0
      }
    };
  }
};

export default {
  getDashboardData,
  getAnalyticsDashboard
};
