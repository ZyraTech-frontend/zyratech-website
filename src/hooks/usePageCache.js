import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { dropPage, keepPage, personOf } from '../store/slices/pageCacheSlice';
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
  const [refreshing, setRefreshing] = useState(enabled);
  const [error, setError] = useState(null);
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
      if (!person || personOf(getState()) !== person) return; // signed out meanwhile
      const data = typeof next === 'function' ? next(getState().pageCache[name]?.data) : next;
      send(keepPage({ name, data, at: Date.now() }));
    });
  }, [dispatch, name, person]);

  const reload = useCallback(async () => {
    const mine = ++turn.current;
    busy.current = true;
    setRefreshing(true);
    setError(null);
    try {
      const data = await loader.current((part) => { if (mine === turn.current) write(part); });
      if (mine === turn.current) write(data);
    } catch (err) {
      if (mine !== turn.current) return;
      const status = err?.response?.status;
      if (status === 401 || status === 403) dispatch(dropPage(name)); // access was taken away: show nothing old
      else if (latest.current) dispatch(addNotification({ type: 'warning', message: "Couldn't refresh this page. It shows what was loaded before." }));
      setError(err);
    } finally {
      if (mine === turn.current) { busy.current = false; setRefreshing(false); }
    }
  }, [dispatch, name, write]);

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

export default usePageCache;
