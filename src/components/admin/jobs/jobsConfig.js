/** Status labels for the admin Jobs screens (C-077). */
export const JOB_STATUS = {
  active: { label: 'Open', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  draft: { label: 'Draft', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
  expired: { label: 'Deadline passed', pill: 'bg-red-50 text-red-600', dot: 'bg-red-400' },
  closed: { label: 'Closed', pill: 'bg-red-50 text-red-600', dot: 'bg-red-400' },
};
export const APP_STATUS = {
  pending: { label: 'To review', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  approved: { label: 'Approved', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { label: 'Rejected', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};
