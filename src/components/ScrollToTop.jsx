import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const WAIT_MS = 3000; // how long a page may take to grow back to its old height
const places = new Map(); // history entry -> how far down the visitor was (memory only)

/**
 * A new page starts at the top. Going back or forward returns to where the visitor was (C-135):
 * it waits until the page is tall enough (else it stays at the top), and lets go as soon as the visitor scrolls, taps or types.
 */
const ScrollToTop = () => {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  const current = useRef(key);
  const lastPath = useRef(null);

  // The browser's own guess comes too early for this app; a browser refresh keeps working as before
  useEffect(() => {
    const own = () => { window.history.scrollRestoration = 'manual'; };
    const browser = () => { window.history.scrollRestoration = 'auto'; };
    const remember = () => places.set(current.current, window.scrollY);
    own();
    window.addEventListener('scroll', remember, { passive: true });
    window.addEventListener('pagehide', browser);
    window.addEventListener('pageshow', own);
    return () => {
      browser();
      window.removeEventListener('scroll', remember);
      window.removeEventListener('pagehide', browser);
      window.removeEventListener('pageshow', own);
    };
  }, []);

  useLayoutEffect(() => { current.current = key; }, [key]);

  useEffect(() => {
    const samePage = lastPath.current === pathname;
    lastPath.current = pathname;
    const place = type === 'POP' ? places.get(key) : undefined;
    const goTo = (top) => window.scrollTo({ top, left: 0, behavior: 'instant' });
    if (!samePage) goTo(0);
    if (!place) return undefined;

    const start = Date.now();
    let frame;
    const stop = () => cancelAnimationFrame(frame);
    const tryIt = () => {
      if (document.documentElement.scrollHeight - window.innerHeight >= place) goTo(place);
      else if (Date.now() - start < WAIT_MS) frame = requestAnimationFrame(tryIt);
    };
    tryIt();
    const taken = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    taken.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => {
      stop();
      taken.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [key, pathname, type]);

  return null;
};

export default ScrollToTop;
