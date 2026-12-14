import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CONSENT_EVENT, readConsent, trackPageView } from '../utils/analytics';

/** Sends a GA4 page view on every public route change, only after Accept (C-048). Renders nothing. */
const AnalyticsTracker = () => {
  const location = useLocation();
  const [consent, setConsent] = useState(() => readConsent());

  useEffect(() => {
    const onChange = (e) => setConsent(e.detail);
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  useEffect(() => {
    if (consent === 'accepted') trackPageView(location.pathname + location.search);
  }, [consent, location.pathname, location.search]);

  return null;
};

export default AnalyticsTracker;
