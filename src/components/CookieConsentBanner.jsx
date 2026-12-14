import React, { useState } from 'react';
import { readConsent, saveConsent } from '../utils/analytics';

/**
 * Cookie notice (C-048). Wording approved by DIDY on 2026-12-14. Analytics starts only after Accept.
 * Shown on the public website only (see App.jsx).
 */
const CookieConsentBanner = () => {
  const [visible, setVisible] = useState(() => readConsent() === null);
  if (!visible) return null;

  const choose = (value) => {
    saveConsent(value);
    setVisible(false);
  };

  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie notice" className="fixed bottom-4 right-4 left-4 sm:left-auto z-50 sm:w-80">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200/80 p-4 space-y-3">
        <p className="text-sm text-gray-700 leading-snug">
          We use cookies to understand how visitors use this website so we can improve it. Analytics cookies are only set if you accept.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => choose('accepted')}
            className="flex-1 bg-[#004fa2] hover:bg-[#003d7d] text-white font-semibold py-2 px-3 rounded-lg text-sm"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={() => choose('declined')}
            className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-2 px-3 rounded-lg text-sm"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieConsentBanner;
