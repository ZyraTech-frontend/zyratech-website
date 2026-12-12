import { useEffect, useRef, useState } from 'react';

/**
 * Five states — Loading timing.
 * Returns true only once `loading` has lasted `delay` ms, and then stays true for at least `minDuration` ms,
 * so a skeleton never flashes on fast responses and never flickers on slow ones.
 */
export const LOADING_DELAY_MS = 200;
export const LOADING_MIN_MS = 500;

export default function useDelayedLoading(loading, { delay = LOADING_DELAY_MS, minDuration = LOADING_MIN_MS } = {}) {
  const [show, setShow] = useState(false);
  const shownAt = useRef(0);

  useEffect(() => {
    let timer;
    if (loading) {
      if (!show) {
        timer = setTimeout(() => {
          shownAt.current = Date.now();
          setShow(true);
        }, delay);
      }
    } else if (show) {
      const remaining = Math.max(0, minDuration - (Date.now() - shownAt.current));
      timer = setTimeout(() => setShow(false), remaining);
    }
    return () => clearTimeout(timer);
  }, [loading, show, delay, minDuration]);

  return show;
}
