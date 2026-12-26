// Small helpers for showing "who did what, when" (activity trail).

const VERBS = {
  CREATE: 'created',
  UPDATE: 'edited',
  DELETE: 'deleted',
  REFUND: 'refunded',
  KEEP: 'decided not to refund',
  REPLY: 'replied to',
  MESSAGE: 'emailed the payer about',
  SEND: 'sent',
  APPROVE: 'approved',
  REJECT: 'rejected',
  PUBLISH: 'published',
  UNPUBLISH: 'unpublished',
  ASSIGN: 'assigned',
  UNASSIGN: 'cleared the assignment of',
};

// Status words a person can choose (accept / reject...) -> what to say about it.
const STATUS_PHRASES = {
  approved: 'approved',
  accepted: 'accepted',
  rejected: 'rejected',
  declined: 'declined',
  pending: 'moved to pending',
  reviewed: 'marked as reviewed',
  completed: 'marked as completed',
};

export const parseChanges = (changes) => {
  if (!changes) return null;
  if (typeof changes === 'object') return changes;
  try {
    return JSON.parse(changes);
  } catch (_) {
    return null;
  }
};

/** The status word stored with a change (accepted, rejected...), or null. */
export const statusOf = (entry) => {
  const s = parseChanges(entry?.changes)?.status;
  return typeof s === 'string' && s.trim() ? s.trim().toLowerCase() : null;
};

/** A short phrase for "{name} ___ this", e.g. "rejected", "refunded", "edited". */
export const describeAction = (action = '', changes = null) => {
  const status = statusOf({ changes });
  if (status) return STATUS_PHRASES[status] || `set the status to ${status}`;
  const verb = VERBS[String(action).split('_')[0]];
  return verb || String(action).toLowerCase().replace(/_/g, ' ');
};

/** The whole phrase after the name, e.g. "edited this" or "assigned this to Sweet witness". */
export const describeEntry = (entry) => {
  const first = String(entry?.action || '').split('_')[0];
  if (first === 'ASSIGN') {
    const who = parseChanges(entry?.changes)?.assignedTo;
    return who ? `assigned this to ${who}` : 'assigned this';
  }
  if (first === 'UNASSIGN') return 'cleared the assignment of this';
  return `${describeAction(entry?.action, entry?.changes)} this`;
};

/** True when this entry is a decision someone made (accept, reject, approve, refund...). */
export const isDecision = (entry) => {
  const first = String(entry?.action || '').split('_')[0];
  return !!statusOf(entry) || ['APPROVE', 'REJECT', 'REFUND', 'KEEP'].includes(first);
};

export const formatWhen = (iso) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
