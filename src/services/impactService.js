/**
 * Impact service (Q-001): real data from the backend Impact tables.
 *   Public:  GET /impact                        -> { metrics, stories (published) }
 *   Admin:   /admin/impact/metrics, /admin/impact/stories, /admin/impact/upload   (key: content)
 * Metrics are the figures on the home page and /impact, in `order`. Published stories appear on /impact.
 */
import api from './api';

const unwrap = (res) => res?.data?.data ?? res?.data ?? null;
const asList = (v) => (Array.isArray(v) ? v : Array.isArray(v?.items) ? v.items : []);

export const STORY_STATUSES = [
  { value: 'draft', label: 'Draft (hidden)' },
  { value: 'published', label: 'Published (on /impact)' },
];

const impactService = {
  // ─── Public ────────────────────────────────────────────────
  getPublicImpact: async () => {
    const data = unwrap(await api.get('/impact')) || {};
    return { metrics: asList(data.metrics), stories: asList(data.stories) };
  },

  // ─── Admin: metrics ────────────────────────────────────────
  listMetrics: async () => asList(unwrap(await api.get('/admin/impact/metrics'))),
  getMetric: async (id) => unwrap(await api.get(`/admin/impact/metrics/${id}`)),
  createMetric: async (data) => unwrap(await api.post('/admin/impact/metrics', data)),
  updateMetric: async (id, data) => unwrap(await api.put(`/admin/impact/metrics/${id}`, data)),
  deleteMetric: async (id) => unwrap(await api.delete(`/admin/impact/metrics/${id}`)),
  /** ids in the new display order */
  reorderMetrics: async (ids) => unwrap(await api.put('/admin/impact/metrics/reorder', { orderedIds: ids })),

  // ─── Admin: stories ────────────────────────────────────────
  listStories: async (params = {}) => {
    const res = await api.get('/admin/impact/stories', { params: { limit: 100, ...params } });
    const data = unwrap(res);
    // paginated reply: { data: [...], pagination }
    return asList(Array.isArray(data) ? data : data?.data ?? data?.stories);
  },
  getStory: async (id) => unwrap(await api.get(`/admin/impact/stories/${id}`)),
  createStory: async (data) => unwrap(await api.post('/admin/impact/stories', data)),
  updateStory: async (id, data) => unwrap(await api.put(`/admin/impact/stories/${id}`, data)),
  deleteStory: async (id) => unwrap(await api.delete(`/admin/impact/stories/${id}`)),

  /** Uploads a story photo; returns its public URL */
  uploadImage: async (file) => {
    const form = new FormData();
    form.append('file', file);
    const data = unwrap(await api.post('/admin/impact/upload', form));
    return data?.url || null;
  },
};

export default impactService;
