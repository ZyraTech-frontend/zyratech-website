/**
 * Where Paystack sends the payer after paying: the verify page on the site they are on right now
 * (dev.zyratechhub.com on staging, zyratechhub.com live). The API only accepts our own sites, so a build
 * address like https://dev.<id>.amplifyapp.com would be replaced by the live site and the payment would
 * never be confirmed on staging.
 */
export const paymentCallbackUrl = (origin = typeof window !== 'undefined' ? window.location.origin : '') =>
  `${(origin || import.meta.env.VITE_APP_URL || 'https://zyratechhub.com').replace(/\/+$/, '')}/payment/verify`;

/**
 * Was this a project payment? Trust what the API says about the payment; the note kept in this browser at
 * the start is only a fallback (it is missing when the payer returns in another tab or browser).
 */
export const isProjectPaymentResult = (details, storedProjectId) => {
  const type = String(details?.paymentType || '').toLowerCase();
  if (type === 'project') return true;
  if (type === 'training' || type === 'course') return false;
  return Boolean(details?.projectRequestId || details?.projectTitle || storedProjectId);
};

/** "GHS 4,263.50" from 4263.5 or "4263.5"; text that already has a currency is left as it is. */
export const formatPaidAmount = (amount) => {
  if (amount === null || amount === undefined || amount === '') return '';
  const n = Number(amount);
  if (!Number.isFinite(n)) return String(amount);
  return `GHS ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
