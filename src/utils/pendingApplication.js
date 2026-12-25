/**
 * The course application being paid for (C-108). Kept for this browser tab only, so someone whose
 * card or mobile money prompt fails can try again without filling in the form a second time.
 */
const KEY = 'payment_application';

export const savePendingApplication = (application) => {
  try { sessionStorage.setItem(KEY, JSON.stringify(application)); } catch { /* storage blocked: they apply again */ }
};

/** The saved application, or null. With a courseId, only when it is for that course. */
export const readPendingApplication = (courseId) => {
  try {
    const a = JSON.parse(sessionStorage.getItem(KEY));
    return a?.applicationId && a.courseId && (!courseId || a.courseId === courseId) ? a : null;
  } catch { return null; }
};

export const clearPendingApplication = () => {
  try { sessionStorage.removeItem(KEY); } catch { /* nothing to clear */ }
};
