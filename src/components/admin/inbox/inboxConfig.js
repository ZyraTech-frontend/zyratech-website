/** Inbox labels for contact inquiries and partnership applications (C-073). */

export const INQUIRY_STATUS = {
  new: { label: 'New', pill: 'bg-[#004fa2]/10 text-[#004fa2]', dot: 'bg-[#004fa2]' },
  read: { label: 'Read', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
  replied: { label: 'Replied', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
};

const SUBJECTS = {
  general: 'General question',
  partnership: 'Partnership',
  collaboration: 'Collaboration',
  support: 'Support',
  media: 'Media',
  training: 'Training',
};

/** "general" → "General question"; unknown values are capitalised. */
export const subjectText = (s) => {
  if (!s) return 'General question';
  const key = String(s).toLowerCase().trim();
  return SUBJECTS[key] || String(s).replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
};

export const APPLICATION_STATUS = {
  pending: { label: 'To review', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  approved: { label: 'Approved', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  rejected: { label: 'Rejected', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

export const ORG_TYPES = {
  corporate: 'Corporate / business',
  ngo: 'NGO / non-profit',
  educational: 'Educational institution',
  government: 'Government agency',
  startup: 'Startup / SME',
  other: 'Other',
};

export const TIMELINES = {
  immediate: 'Immediate (1–3 months)',
  short: 'Short-term (3–6 months)',
  medium: 'Medium-term (6–12 months)',
  long: 'Long-term (1+ years)',
  flexible: 'Flexible',
};

const COUNTRIES = { gh: 'Ghana', ng: 'Nigeria', ke: 'Kenya', za: 'South Africa', us: 'United States', gb: 'United Kingdom', uk: 'United Kingdom' };
/** "gh" → "Ghana"; anything else is shown as typed. */
export const countryText = (c) => (c ? COUNTRIES[String(c).toLowerCase()] || c : null);
