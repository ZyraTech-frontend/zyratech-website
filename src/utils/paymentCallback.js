/**
 * Where Paystack sends the payer after paying: the verify page on the site they are on right now
 * (dev.zyratechhub.com on staging, zyratechhub.com live). The API only accepts our own sites, so a build
 * address like https://dev.<id>.amplifyapp.com would be replaced by the live site and the payment would
 * never be confirmed on staging.
 */
export const paymentCallbackUrl = (origin = typeof window !== 'undefined' ? window.location.origin : '') =>
  `${(origin || import.meta.env.VITE_APP_URL || 'https://zyratechhub.com').replace(/\/+$/, '')}/payment/verify`;
