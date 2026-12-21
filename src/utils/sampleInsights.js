/**
 * SAMPLE numbers for the three Insights screens that are not connected to a data source yet
 * (Website analytics, User journeys, Abandoned forms). They are examples, not real visitors, and each
 * screen says so. Real numbers arrive with Google Analytics step 2 (C-048). People are made up
 * (@example.com). Nothing here is sent anywhere.
 */

export const RANGES = [
  { value: 'today', label: 'Today' },
  { value: '7days', label: 'Last 7 days' },
  { value: '30days', label: 'Last 30 days' },
];

const hoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();

export const siteStats = {
  visitors: { value: 12847, change: 18.5 },
  pageViews: { value: 45234, change: 12.3 },
  avgSession: { value: '4m 32s', change: -2.1 },
  conversions: { value: 423, change: 22.4 },
  uniqueUsers: { value: 8432, change: 15.7 },
  bounceRate: { value: '38.2%', change: -5.3 },
};

export const dailyViews = [
  { day: 'Mon', views: 5820 }, { day: 'Tue', views: 6410 }, { day: 'Wed', views: 7120 },
  { day: 'Thu', views: 6880 }, { day: 'Fri', views: 7350 }, { day: 'Sat', views: 5240 }, { day: 'Sun', views: 6414 },
];

export const topPages = [
  { path: '/', title: 'Home page', views: 8234, visitors: 6123, avgTime: '3m 12s', bounce: 32.4 },
  { path: '/training', title: 'Training courses', views: 5421, visitors: 4234, avgTime: '6m 45s', bounce: 28.1 },
  { path: '/services', title: 'Our services', views: 4321, visitors: 3456, avgTime: '4m 23s', bounce: 35.7 },
  { path: '/about', title: 'About us', views: 3234, visitors: 2845, avgTime: '3m 56s', bounce: 41.2 },
  { path: '/projects', title: 'Our projects', views: 2845, visitors: 2234, avgTime: '5m 12s', bounce: 36.8 },
  { path: '/contact', title: 'Contact us', views: 2134, visitors: 1834, avgTime: '2m 34s', bounce: 44.3 },
  { path: '/blog', title: 'Blog', views: 1923, visitors: 1623, avgTime: '7m 23s', bounce: 25.6 },
  { path: '/partnerships', title: 'Partnerships', views: 1456, visitors: 1245, avgTime: '4m 45s', bounce: 38.9 },
];

export const trafficSources = [
  { label: 'Direct', value: 4523, share: 35.2, change: 12.3 },
  { label: 'Organic search', value: 3845, share: 29.9, change: 18.7 },
  { label: 'Social media', value: 2345, share: 18.3, change: -5.2 },
  { label: 'Referral', value: 1234, share: 9.6, change: 8.4 },
  { label: 'Email', value: 900, share: 7.0, change: 15.6 },
];

export const devices = [
  { label: 'Desktop', value: 7234, share: 56.3, note: 'Avg session 5m 23s' },
  { label: 'Mobile', value: 4523, share: 35.2, note: 'Avg session 3m 45s' },
  { label: 'Tablet', value: 1090, share: 8.5, note: 'Avg session 4m 12s' },
];

export const locations = [
  { label: 'Ghana', value: 8923, share: 69.5 },
  { label: 'Nigeria', value: 2345, share: 18.3 },
  { label: 'United States', value: 845, share: 6.6 },
  { label: 'United Kingdom', value: 523, share: 4.1 },
  { label: 'Other countries', value: 211, share: 1.6 },
];

export const engagement = [
  { label: 'Pages per session', value: '3.52', change: 8.2 },
  { label: 'New vs returning', value: '65% / 35%', change: null },
  { label: 'Conversion rate', value: '3.29%', change: 12.4 },
  { label: 'Exit rate', value: '42.1%', change: -6.3 },
];

export const journeyStats = { total: 1847, converted: 423, abandoned: 892, active: 74, avgDuration: '8m 42s', conversionRate: 22.9 };

export const journeys = [
  {
    id: 'journey_001', who: 'yaw.test@example.com', status: 'converted', startedAt: hoursAgo(3), duration: '22m 12s',
    device: 'Desktop', browser: 'Chrome 120', location: 'Accra, Ghana', pages: 8, actions: 15, goal: 'Course registration',
    path: [
      { url: '/', title: 'Home', time: '2m 34s' }, { url: '/training', title: 'Training courses', time: '5m 10s' },
      { url: '/training/python', title: 'Python course', time: '8m 45s' }, { url: '/training/register', title: 'Course registration', time: '5m 43s' },
      { url: '/payment/success', title: 'Payment success', time: '—' },
    ],
  },
  {
    id: 'journey_002', who: 'Visitor 67890', status: 'abandoned', startedAt: hoursAgo(7), duration: '7m 15s',
    device: 'Mobile', browser: 'Safari iOS', location: 'Kumasi, Ghana', pages: 4, actions: 6, goal: null,
    path: [
      { url: '/', title: 'Home', time: '1m 20s' }, { url: '/services', title: 'Our services', time: '3m 15s' },
      { url: '/training', title: 'Training courses', time: '2m 40s' },
    ],
  },
  {
    id: 'journey_003', who: 'ama.test@example.com', status: 'active', startedAt: hoursAgo(0.2), duration: 'Ongoing',
    device: 'Desktop', browser: 'Firefox 121', location: 'Tema, Ghana', pages: 3, actions: 5, goal: null,
    path: [
      { url: '/', title: 'Home', time: '1m 45s' }, { url: '/about', title: 'About us', time: '4m 20s' },
      { url: '/projects', title: 'Our projects', time: 'Now' },
    ],
  },
];

export const abandonedStats = { total: 347, pending: 142, contacted: 108, recovered: 67, expired: 30, recoveryRate: 19.3, avgCompletion: 58.5 };

export const abandonedForms = [
  { id: 'form_001', name: 'Yaw Test', email: 'yaw.test@example.com', phone: '+233 20 000 0001', course: 'Python Full Course', at: hoursAgo(5), percent: 75, step: 'Payment information', done: 3, steps: 4, device: 'Desktop', location: 'Accra, Ghana', status: 'pending', emails: 0, schedule: 'Weekend (8 weeks)' },
  { id: 'form_002', name: 'Ama Test', email: 'ama.test@example.com', phone: '+233 20 000 0002', course: 'Data Analysis with Excel', at: hoursAgo(9), percent: 50, step: 'Personal information', done: 2, steps: 4, device: 'Mobile', location: 'Kumasi, Ghana', status: 'contacted', emails: 1, schedule: null },
  { id: 'form_003', name: 'Kofi Test', email: 'kofi.test@example.com', phone: '+233 20 000 0003', course: 'Graphic Design', at: hoursAgo(30), percent: 90, step: 'Confirm and pay', done: 4, steps: 4, device: 'Desktop', location: 'Tema, Ghana', status: 'recovered', emails: 2, schedule: 'Weekday evening (6 weeks)' },
  { id: 'form_004', name: 'Esi Test', email: 'esi.test@example.com', phone: null, course: 'Cloud Fundamentals', at: hoursAgo(190), percent: 25, step: 'Course selection', done: 1, steps: 4, device: 'Tablet', location: 'Takoradi, Ghana', status: 'expired', emails: 3, schedule: null },
];

export const FORM_STATUS = {
  pending: { label: 'To contact', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  contacted: { label: 'Contacted', pill: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
  recovered: { label: 'Recovered', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  expired: { label: 'Expired', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
};

export const JOURNEY_STATUS = {
  converted: { label: 'Signed up', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  abandoned: { label: 'Left', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  active: { label: 'Browsing now', pill: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500' },
};

export const recoveryTemplate = (name, course) => ({
  subject: `Finish your ${course} registration`,
  message: `Hi ${name.split(' ')[0]},\n\nYou started registering for ${course} but did not finish. Your details are saved, so you can carry on where you stopped.\n\nIf you need help, reply to this email and our training team will assist you.\n\nZyra Tech Hub Training Team`,
});
