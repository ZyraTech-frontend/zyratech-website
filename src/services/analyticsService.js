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
};

export default analyticsService;
