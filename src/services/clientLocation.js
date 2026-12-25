/**
 * The admin's actual location (C-120): asked from the browser, which asks the person.
 * Kept in memory only, never in browser storage, and sent as a header with sign-in, sign-out and changes.
 */

const FRESH_MS = 2 * 60 * 1000;
const ANSWER_MS = 45 * 1000; // some browsers never answer when the question is closed

let last = null; // { latitude, longitude, accuracy, at }
let asking = null;
let device = '';
let lastReason = null;

const problem = (code) => Object.assign(new Error(code), { code });

const ask = (options) => new Promise((resolve, reject) => {
  if (typeof navigator === 'undefined' || !navigator.geolocation) { reject(problem('unsupported')); return; }
  const timer = setTimeout(() => reject(problem('unanswered')), ANSWER_MS);
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      clearTimeout(timer);
      last = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy, at: Date.now() };
      lastReason = null;
      resolve(last);
    },
    (e) => { clearTimeout(timer); reject(problem(e.code === 1 ? 'denied' : 'unavailable')); },
    options,
  );
});

/** Phone model and real system version, from the browsers that share them (Chrome, Edge). */
const readDevice = async () => {
  try {
    const d = await navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']);
    const clean = (v) => String(v || '').replace(/[^\w .()+/-]/g, '').slice(0, 20);
    device = `${String(d.model || '').replace(/[^\w .()+/-]/g, '').slice(0, 60)}|${clean(d.platform)}|${String(d.platformVersion || '').replace(/[^\d.]/g, '').slice(0, 20)}`;
  } catch { /* not shared */ }
};

export const hasLocation = () => !!last;

/** Why the last try failed, or null. */
export const locationReason = () => lastReason;

/**
 * A recent location: GPS first, then Wi-Fi if GPS gives nothing.
 * Rejects with code denied | unavailable | unanswered | unsupported.
 */
export const ensureLocation = () => {
  if (last && Date.now() - last.at < FRESH_MS) return Promise.resolve(last);
  if (!asking) {
    asking = (async () => {
      if (!device) await readDevice();
      try {
        return await ask({ enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
      } catch (e) {
        if (e.code !== 'unavailable') throw e;
        return ask({ enableHighAccuracy: false, timeout: 12000, maximumAge: FRESH_MS });
      }
    })().catch((e) => { lastReason = e.code || 'unavailable'; throw e; }).finally(() => { asking = null; });
  }
  return asking;
};

/** Tries for a fresh location, but never fails and never waits longer than `ms`. */
export const tryLocation = (ms = ANSWER_MS) => Promise.race([
  ensureLocation().catch(() => null),
  new Promise((r) => { setTimeout(r, ms, null); }),
]);

/** Headers for a request. Uses the location we have, and renews an old one in the background for next time. */
export const locationHeaders = () => {
  if (!last) return {};
  const age = Math.max(0, Math.round((Date.now() - last.at) / 1000));
  if (age * 1000 > FRESH_MS) ensureLocation().catch(() => {});
  return {
    'X-Client-Location': [last.latitude.toFixed(6), last.longitude.toFixed(6), Math.round(last.accuracy || 0), age].join(','),
    ...(device && { 'X-Client-Device': device }),
  };
};

/** After sign-out, the next person on this device is asked again. */
export const forgetLocation = () => { last = null; };
