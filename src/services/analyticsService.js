/**
 * Analytics overview (C-024): real counts from our own records, super admin only.
 * GET /admin/analytics/overview
 */
import api from './api';

const analyticsService = {
  getOverview: async () => {
    const res = await api.get('/admin/analytics/overview');
    return res?.data?.data ?? null;
  },

  /**
   * GET /admin/analytics/website?range=7d|30d|90d (C-089): real GA4 numbers, super admin.
   * Returns { configured: false, reason } until DIDY sets the GA4 key on the API.
   */
  getWebsite: async (range = '30d') => {
    const res = await api.get('/admin/analytics/website', { params: { range } });
    return res?.data?.data ?? { configured: false, reason: 'No response from the server.' };
  },
};

export default analyticsService;
