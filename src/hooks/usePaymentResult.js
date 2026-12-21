import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import paymentService from '../services/paymentService';

/**
 * Details of a confirmed payment for the success pages (C-071).
 * Uses the details handed over by the verify page; when they are missing (page reloaded, opened from a
 * link, or the browser dropped them) it loads the payment again from ?reference= so the page never breaks.
 */
const usePaymentResult = () => {
  const location = useLocation();
  const [params] = useSearchParams();
  const handed = location.state && typeof location.state === 'object' ? location.state : null;
  const reference = handed?.reference || params.get('reference') || null;
  const [result, setResult] = useState(handed);
  const [loading, setLoading] = useState(!handed && !!reference);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (handed || !reference) return undefined;
    let alive = true;
    paymentService.verifyPayment(reference)
      .then((d) => {
        if (!alive) return;
        setResult({
          ...d,
          applicantName: d.studentName,
          applicantEmail: d.studentEmail,
          paymentMethod: d.paymentMethod || d.channel,
        });
      })
      .catch((e) => { if (alive) setError(e); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [handed, reference]);

  return { result: result || {}, reference, loading, error, missing: !handed && !reference };
};

export default usePaymentResult;
