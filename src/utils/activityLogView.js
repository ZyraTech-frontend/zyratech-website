/** Pure helpers for the activity log screens (C-073); tested in activityLogView.test.js. */

/** "just now", "5 min ago", "3 h ago", "Yesterday", "12 Dec" */
export const timeAgo = (date, now = new Date()) => {
  if (!date) return '—';
  const d = new Date(date);
  const mins = Math.floor((now - d) / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  if (hours < 48) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) });
};

/** Group heading for a log: "Today", "Yesterday" or "Mon 14 Dec 2026". */
export const dayLabel = (date, now = new Date()) => {
  const d = new Date(date);
  const startOf = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(now) - startOf(d)) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

/** Split sorted logs into [{ label, items }] by day. */
export const groupByDay = (logs = [], now = new Date()) => {
  const groups = [];
  logs.forEach((log) => {
    const label = dayLabel(log.timestamp, now);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(log);
    else groups.push({ label, items: [log] });
  });
  return groups;
};

/** The logged `changes` as readable rows: [{ label, value }]. Accepts a JSON string or an object. */
export const changeRows = (changes) => {
  if (changes === null || changes === undefined || changes === '') return [];
  let c = changes;
  if (typeof c === 'string') {
    try { c = JSON.parse(c); } catch { return [{ label: 'Details', value: c }]; }
  }
  if (typeof c !== 'object') return [{ label: 'Details', value: String(c) }];
  const label = (k) => ({ method: 'Request', path: 'Address', fields: 'Fields changed', status: 'Status', assignedTo: 'Assigned to' }[k]
    || k.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^\w/, (x) => x.toUpperCase()));
  return Object.entries(c)
    .filter(([k]) => k !== 'clientLocation') // shown with the place, see whereOf
    .filter(([k, v]) => v !== null && v !== undefined && v !== '' && !k.endsWith('Id'))
    .map(([k, v]) => ({
      label: label(k),
      value: Array.isArray(v) ? (v.length ? v.join(', ') : 'none') : typeof v === 'object' ? JSON.stringify(v) : String(v),
    }));
};

/** Who the line is about: a failed sign-in to no known account has nobody. ("System" is the name the service gives such lines.) */
export const nameOf = (log) => (log?.type === 'login_failed' && !log.user?.email ? 'Unknown' : log?.user?.name || 'System');

/** Plain words for the place: "Accra, Greater Accra, Ghana" or null. */
export const placeOf = (log) => [log?.city, log?.region, log?.country].filter(Boolean).join(', ') || null;

/** The spot the person's device reported (C-120): coordinates, how exact, how old and a map link; null when there is none. */
export const whereOf = (log) => {
  if (!Number.isFinite(log?.latitude) || !Number.isFinite(log?.longitude)) return null;
  let info = {};
  try { info = JSON.parse(log.details?.changes || '{}')?.clientLocation || {}; } catch { /* older line */ }
  const m = info.accuracyMeters;
  const coordinates = `${log.latitude.toFixed(6)}, ${log.longitude.toFixed(6)}`;
  const minutes = Math.round((info.ageSeconds || 0) / 60);
  return {
    coordinates,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates.replace(' ', ''))}`,
    accuracy: Number.isFinite(m) ? `Within about ${m < 1000 ? `${Math.max(1, m)} m` : `${(m / 1000).toFixed(1)} km`}` : null,
    rough: m > 1000,
    age: minutes >= 1 ? `Read ${minutes} min before this action` : null,
  };
};

/** The network's everyday name: MTN Ghana is registered as Scancom. */
export const networkOf = (log) => (/^scancom/i.test(log?.isp || '') ? `MTN Ghana (${log.isp})` : log?.isp || null);
export const deviceOf = (log) => [log?.deviceBrand, log?.deviceModel].filter(Boolean).join(' ') || (log?.deviceType ? log.deviceType.replace(/^\w/, (x) => x.toUpperCase()) : null);
export const osOf = (log) => [log?.osName, log?.osVersion].filter(Boolean).join(' ') || null;
export const browserOf = (log) => [log?.browserName, log?.browserVersion].filter(Boolean).join(' ') || null;
