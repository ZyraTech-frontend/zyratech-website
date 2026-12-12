import { useSyncExternalStore } from 'react';

/**
 * Five states — Offline. `true` while the browser has a network connection.
 * Shared by the offline banner, DataState and any button that needs the network.
 */
const subscribe = (callback) => {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
};

const getSnapshot = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false);

export default function useOnlineStatus() {
  return useSyncExternalStore(subscribe, getSnapshot, () => true);
}

/**
 * Props for a button that needs the network: greyed out with the reason while offline.
 *   const net = useNeedsNetwork('Connect to save');
 *   <button {...net} disabled={saving || net.disabled}>Save</button>
 */
export function useNeedsNetwork(reason = 'Connect to send') {
  const online = useOnlineStatus();
  return online
    ? { 'data-needs-network': true }
    : { 'data-needs-network': true, disabled: true, 'aria-disabled': true, title: reason };
}
