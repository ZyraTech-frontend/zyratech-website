import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { dropPage, keepPage, personOf, PUBLIC } from '../store/slices/pageCacheSlice';
import { addNotification } from '../store/slices/uiSlice';

export const MAX_AGE_MS = 10 * 60 * 1000; // older than this: load it as if for the first time

/**
 * The data of an admin list (C-129): shows what was loaded last straight away and refreshes it behind the scenes.
 *
 * `load(show)` returns the data; `show(data)` can put a first part on screen early.
 * Returns { data, setData, loading, refreshing, error, reload }: `loading` only when there is nothing to show yet,
 * `error` only when nothing can be shown (a failed refresh keeps the list and says so).
 * Never use it for payments, sign-in or permissions: those must always be fresh.
 */
const usePageCache = (name, load, { enabled = true } = {}) => {
  const dispatch = useDispatch();
  const person = useSelector(personOf);
  const entry = useSelector((s) => s.pageCache[name]);
  const isPublic = name.startsWith(PUBLIC);
  // Kept with the name, so opening another item in the same page starts as loading, not as "not found"
  const [status, setStatus] = useState({ name, refreshing: enabled, error: null });
  const { refreshing, error } = status.name === name ? status : { refreshing: enabled, error: null };
  const loader = useRef(load);
  const turn = useRef(0); // only the newest load, or a change made on the page, may write
  const busy = useRef(false);
  const [opened] = useState(() => Date.now());
  const usable = entry && opened - entry.at < MAX_AGE_MS ? entry : null;
  const latest = useRef(usable);
  useEffect(() => { loader.current = load; latest.current = usable; });

  /** `next` is the new data, or a function of what is kept now. */
  const write = useCallback((next) => {
    dispatch((send, getState) => {
      if (!isPublic && (!person || personOf(getState()) !== person)) return; // signed out meanwhile
      const data = typeof next === 'function' ? next(getState().pageCache[name]?.data) : next;
      send(keepPage({ name, data, at: Date.now() }));
    });
  }, [dispatch, name, person, isPublic]);

  const reload = useCallback(async () => {
    const mine = ++turn.current;
    busy.current = true;
    let failed = null;
    setStatus({ name, refreshing: true, error: null });
    try {
      const data = await loader.current((part) => { if (mine === turn.current) write(part); });
      if (mine === turn.current) write(data);
    } catch (err) {
      if (mine !== turn.current) return;
      const code = err?.response?.status;
      // Access was taken away, or a public item was closed or removed: show nothing old
      if (code === 401 || code === 403 || (isPublic && code >= 400 && code < 500 && code !== 408 && code !== 429)) dispatch(dropPage(name));
      else if (latest.current && !isPublic) dispatch(addNotification({ type: 'warning', message: "Couldn't refresh this page. It shows what was loaded before." }));
      failed = err;
    } finally {
      if (mine === turn.current) { busy.current = false; setStatus({ name, refreshing: false, error: failed }); }
    }
  }, [dispatch, name, write, isPublic]);

  /** Changes the list on screen after a save. An older answer still on its way can't undo it: it is asked for again. */
  const setData = useCallback((next) => {
    write(next);
    if (busy.current) reload();
  }, [write, reload]);

  useEffect(() => {
    if (enabled) reload();
    return () => { turn.current += 1; };
  }, [enabled, reload]);

  const data = usable?.data;
  return { data, setData, loading: refreshing && !usable, refreshing, error: usable ? null : error, reload };
};

/**
 * The same for public website content (C-134): kept for every visitor, signed in or not, and a failed refresh stays silent.
 * Never use it on an application or payment page: price, deadline and payment state must be fresh there.
 */
export const usePublicPage = (name, load) => usePageCache(PUBLIC + name, load);

export default usePageCache;
