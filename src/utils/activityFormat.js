// Small helpers for showing "who did what, when" (activity trail).

const VERBS = { CREATE: 'Created', UPDATE: 'Edited', DELETE: 'Deleted' };

export const describeAction = (action = '') => {
  const verb = VERBS[String(action).split('_')[0]];
  return verb || String(action).toLowerCase().replace(/_/g, ' ');
};

export const formatWhen = (iso) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
