import React, { useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import useOnlineStatus from './useOnlineStatus';

/**
 * Five states — Offline. A quiet banner at the top of every page (public site and admin).
 * While offline it also sets <html data-offline>, which greys out buttons that need the network
 * (form submit buttons and anything marked data-needs-network; see src/index.css).
 */
const OfflineBanner = () => {
  const online = useOnlineStatus();

  useEffect(() => {
    const root = document.documentElement;
    if (online) root.removeAttribute('data-offline');
    else root.setAttribute('data-offline', '');
  }, [online]);

  if (online) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-[60] w-full bg-gray-800 text-gray-100 text-sm px-4 py-2 flex items-center justify-center gap-2"
    >
      <WifiOff size={16} aria-hidden="true" />
      <span>You’re offline. You can keep reading; saving and sending will work again when you reconnect.</span>
    </div>
  );
};

export default OfflineBanner;
