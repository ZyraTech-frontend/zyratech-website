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
  }
};

export default applicationDraftService;
