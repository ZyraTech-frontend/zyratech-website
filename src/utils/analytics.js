/**
 * Google Analytics 4 for the PUBLIC website only (C-048).
 * - The Measurement ID comes from the build (Amplify branch setting VITE_GA_MEASUREMENT_ID).
 *   No ID = no tracking (local runs, tests, and branches without the setting).
 * - Nothing loads until the visitor presses Accept on the cookie notice (approved wording, DIDY 2026-12-14).
 * - Admin hosts are never tracked (App.jsx renders the notice and tracker only on the public site).
 */

/* global __GA_MEASUREMENT_ID__ */
const ID = (typeof __GA_MEASUREMENT_ID__ !== 'undefined' && __GA_MEASUREMENT_ID__) || '';
export const GA_MEASUREMENT_ID = /^G-[A-Z0-9]+$/.test(ID) ? ID : '';

export const CONSENT_KEY = 'zt_cookie_consent_v2'; // 'accepted' | 'declined'
export const CONSENT_EVENT = 'zt-consent-changed';

export const readConsent = () => {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === 'accepted' || v === 'declined' ? v : null;
  } catch {
    return null;
  }
};

export const saveConsent = (value) => {
  try {
    localStorage.setItem(CONSENT_KEY, value);
    localStorage.removeItem('cookieConsent'); // old banner's answer (it never mentioned analytics)
  } catch {
    /* storage unavailable */
  }
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
};

let loaded = false;

/** Loads gtag.js once, only with an ID and only after Accept. Returns true when tracking is on. */
export const ensureAnalytics = () => {
  if (!GA_MEASUREMENT_ID || readConsent() !== 'accepted' || typeof window === 'undefined') return false;
  if (loaded) return true;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
  };
  window.gtag('js', new Date());
  // Page views are sent by trackPageView on every route change (single-page app)
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(s);
  return true;
};

export const trackPageView = (path) => {
  if (!ensureAnalytics()) return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
};

export const trackEvent = (name, params = {}) => {
  if (!ensureAnalytics()) return;
  window.gtag('event', name, params);
};
