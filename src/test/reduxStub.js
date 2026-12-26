/**
 * react-redux for page tests: a real page cache plus whatever other state the test gives.
 *   vi.mock('react-redux', async () => (await import('<path>/test/reduxStub')).default(() => ({ ...state }), (action) => {...}));
 */
import { useSyncExternalStore } from 'react';
import { beforeEach } from 'vitest';
import pageCache from '../store/slices/pageCacheSlice';

export default function reduxStub(otherState = () => ({}), onDispatch = () => {}) {
  let kept = {};
  const listeners = new Set();
  const getState = () => ({ auth: { user: { id: 'u1' } }, ...otherState(), pageCache: kept });
  const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
  const dispatch = (action) => {
    if (typeof action === 'function') return action(dispatch, getState);
    const next = pageCache(kept, action);
    if (next !== kept) { kept = next; listeners.forEach((l) => l()); return action; }
    return onDispatch(action);
  };
  beforeEach(() => { kept = {}; });
  return {
    useDispatch: () => dispatch,
    useSelector: (fn) => { useSyncExternalStore(subscribe, () => kept); return fn(getState()); },
  };
}
