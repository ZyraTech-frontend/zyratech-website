/** Readable device names for "Signed-in devices" on My profile (C-082). */

export const browserFrom = (ua = '') => {
  if (/Edg\//.test(ua)) return 'Edge';
  if (/OPR\/|Opera/.test(ua)) return 'Opera';
  if (/SamsungBrowser/.test(ua)) return 'Samsung Internet';
  if (/Firefox\//.test(ua)) return 'Firefox';
  if (/Chrome\//.test(ua) || /CriOS/.test(ua)) return 'Chrome';
  if (/Safari\//.test(ua)) return 'Safari';
  if (/PostmanRuntime/.test(ua)) return 'Postman';
  return null;
};

export const osFrom = (ua = '') => {
  if (/Windows NT/.test(ua)) return 'Windows';
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS';
  if (/Android/.test(ua)) return 'Android';
  if (/Mac OS X|Macintosh/.test(ua)) return 'macOS';
  if (/CrOS/.test(ua)) return 'ChromeOS';
  if (/Linux/.test(ua)) return 'Linux';
  return null;
};

export const isPhone = (ua = '') => /iPhone|Android.+Mobile|Mobile Safari/.test(ua);

/** "Chrome on Windows", or "Unknown device". */
export const deviceName = (ua) => {
  const b = browserFrom(ua || '');
  const o = osFrom(ua || '');
  if (b && o) return `${b} on ${o}`;
  return b || o || 'Unknown device';
};

/** Newest first; the newest one from this exact browser is marked `current`. */
export const markSessions = (sessions, currentUa) => {
  const sorted = [...(sessions || [])].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  let marked = false;
  return sorted.map((s) => {
    const current = !marked && !!currentUa && s.userAgent === currentUa;
    if (current) marked = true;
    return { ...s, current, name: deviceName(s.userAgent), phone: isPhone(s.userAgent || '') };
  });
};
