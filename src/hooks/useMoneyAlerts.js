/**
 * Payment alerts for whoever has the Payments permission (HR for now, D-029; C-141): payments, rejections and refunds.
 * Asks again every minute while the tab is open, and at once when the person comes back to it. What arrives while they
 * work also shows as a message on screen. The refund list comes from the server, so it can't be lost or marked away.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import paymentService from '../services/paymentService';
import { addNotification } from '../store/slices/uiSlice';
import { alertMessage } from '../utils/moneyAlerts';

export const MONEY_CHANGED = 'money-changed'; // something was paid, rejected or refunded: lists should load again
const EVERY_MS = 60 * 1000;
const AWAY_MS = 30 * 60 * 1000; // nobody touched the page for this long: stop asking, so a forgotten tab can still be signed out
const seenKey = (userId) => `money_alerts_seen:${userId}`;

// The header is drawn again on every page: keep the last answer so the badge doesn't blink. Never shown to someone else.
let last = { userId: null, data: null };

// The alerts looked at, by id: Paystack's payment time can be a little older than what is already on the list
const readSeen = (userId) => { try { const ids = JSON.parse(localStorage.getItem(seenKey(userId))); return Array.isArray(ids) ? ids : []; } catch { return []; } };

const useMoneyAlerts = (userId) => {
  const dispatch = useDispatch();
  const [data, setData] = useState(last.userId === userId ? last.data : null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [seen, setSeen] = useState(() => readSeen(userId));
  const alive = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const next = await paymentService.getAlerts();
      if (!alive.current) return;
      const before = last.userId === userId ? last.data : null;
      last = { userId, data: next };
      setData(next);
      setError(null);
      if (before) {
        const known = new Set(before.feed.map((e) => e.id));
        const oldest = before.feed.at(-1)?.at || '';
        const fresh = next.feed.filter((e) => !known.has(e.id) && e.at >= oldest);
        if (fresh.length > 0) window.dispatchEvent(new CustomEvent(MONEY_CHANGED, { detail: 'alerts' }));
        const told = fresh.filter((e) => e.type !== 'refund');
        if (told.length === 1) dispatch(addNotification({ ...alertMessage(told[0]), duration: 8000 }));
        else if (told.length > 1) dispatch(addNotification({ type: 'info', message: `${told.length} new payment alerts. Open the bell to see them.`, duration: 8000 }));
      }
    } catch (err) {
      if (!alive.current) return;
      if ([401, 403].includes(err?.response?.status)) { last = { userId: null, data: null }; setData(null); } // access was taken away
      setError(err);
    } finally {
      if (alive.current) setLoading(false);
    }
  }, [dispatch, userId]);

  useEffect(() => {
    alive.current = true;
    load();
    let active = Date.now();
    const away = () => Date.now() - active > AWAY_MS;
    const visible = () => { if (document.visibilityState === 'visible' && !away()) load(); };
    const back = () => { const wasAway = away(); active = Date.now(); if (wasAway) load(); };
    const looking = () => { if (document.visibilityState === 'visible') { active = Date.now(); load(); } };
    const changed = (e) => { if (e.detail !== 'alerts') load(); };
    const timer = setInterval(visible, EVERY_MS);
    document.addEventListener('visibilitychange', looking);
    const signs = ['pointermove', 'pointerdown', 'keydown'];
    signs.forEach((s) => window.addEventListener(s, back, { passive: true }));
    window.addEventListener(MONEY_CHANGED, changed);
    return () => {
      alive.current = false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', looking);
      signs.forEach((s) => window.removeEventListener(s, back));
      window.removeEventListener(MONEY_CHANGED, changed);
    };
  }, [load]);

  const markSeen = useCallback(() => {
    if (!data?.feed.length) return;
    const ids = data.feed.map((e) => e.id);
    try { localStorage.setItem(seenKey(userId), JSON.stringify(ids)); } catch { /* private window: shows as new again next time */ }
    setSeen(ids);
  }, [data, userId]);

  return { data, error, loading, seen, markSeen, reload: load };
};

export default useMoneyAlerts;
