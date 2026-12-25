/**
 * Application Drafts Service (C-091/C-092)
 * Saves an in-progress course application so we can email a reminder if the visitor doesn't finish -
 * only when they've ticked the consent checkbox on the form. See docs/platform/CARRY-FORWARD.md.
 */

import api from './api';

const applicationDraftService = {
  /**
   * Save (or update) a draft. Fails silently from the caller's point of view - this is a
   * best-effort background save, never something that should block or interrupt the form.
   */
  saveDraft: async ({ courseId, email, name, step, consent }) => {
    try {
      await api.post('/application-drafts', { courseId, email, name, step, consent });
      return true;
    } catch (error) {
      console.error('Failed to save application draft:', error);
      return false;
    }
  },

  // Everyone who saved their progress and did not finish (super admin). { items, stats }
  list: async () => {
    const response = await api.get('/admin/application-drafts');
    const data = response.data?.data;
    return { items: Array.isArray(data?.items) ? data.items : [], stats: data?.stats || {} };
  },

  // Emails one person the "finish your application" reminder. Returns the updated row.
  sendReminder: async (id) => {
    const response = await api.post(`/admin/application-drafts/${id}/send`);
    return response.data?.data;
  }
};

export default applicationDraftService;
