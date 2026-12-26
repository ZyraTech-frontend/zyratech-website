/** Helpers for the admin Newsletter screens (C-082). */

const DAY = 24 * 3600 * 1000;

export const subscriberStats = (list, now = Date.now()) => {
  const rows = list || [];
  return {
    total: rows.length,
    subscribed: rows.filter((s) => s.status === 'subscribed').length,
    unsubscribed: rows.filter((s) => s.status === 'unsubscribed').length,
    thisWeek: rows.filter((s) => s.createdAt && now - new Date(s.createdAt).getTime() <= 7 * DAY).length,
  };
};

export const matchesSubscriber = (s, q) => {
  const t = String(q || '').trim().toLowerCase();
  if (!t) return true;
  return [s.email, s.name].some((v) => String(v || '').toLowerCase().includes(t));
};

/** One CSV cell: quoted, inner quotes doubled, and a leading = + - @ neutralised so spreadsheets don't run it. */
export const csvCell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export const subscribersCsv = (list) => [
  ['Email', 'Name', 'Status', 'Signed up'].map(csvCell).join(','),
  ...(list || []).map((s) => [s.email, s.name || '', s.status, s.createdAt ? new Date(s.createdAt).toISOString().slice(0, 10) : ''].map(csvCell).join(',')),
].join('\r\n');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** One escaped line, with web addresses made clickable (a full stop or bracket after one is not part of it). */
const line = (l) => esc(l).replace(/https?:\/\/(?:(?!&quot;|&lt;|&gt;)[^\s<])+/g, (url) => {
  const end = url.match(/[.,;:!?)\]]*$/)[0];
  const link = end ? url.slice(0, -end.length) : url;
  return `<a href="${link}" style="color:#004fa2">${link}</a>${end}`;
});

/**
 * The message an admin types (plain text) → simple email HTML. Blank line = new paragraph,
 * "## " = heading, "- " = list. Everything is escaped, so no HTML can be injected.
 */
export const textToEmailHtml = (text) => String(text || '')
  .replace(/\r\n/g, '\n')
  .split(/\n\s*\n/)
  .map((p) => p.trim())
  .filter(Boolean)
  .map((p) => {
    const lines = p.split('\n').map((l) => l.trim());
    if (lines.length === 1 && /^#{1,3}\s+/.test(lines[0])) {
      return `<h2 style="margin:24px 0 8px;font-size:20px;color:#111827">${esc(lines[0].replace(/^#{1,3}\s+/, ''))}</h2>`;
    }
    if (lines.every((l) => /^[-*•]\s+/.test(l))) {
      return `<ul style="margin:0 0 16px;padding-left:20px">${lines.map((l) => `<li style="margin:4px 0">${line(l.replace(/^[-*•]\s+/, ''))}</li>`).join('')}</ul>`;
    }
    return `<p style="margin:0 0 16px;line-height:1.6">${lines.map(line).join('<br>')}</p>`;
  })
  .join('\n');

/** Plain-text version for email clients that don't show HTML. */
export const textToPlain = (text) => String(text || '').replace(/^#{1,3}\s+/gm, '').trim();

export const CAMPAIGN_STATUS = {
  sent: { label: 'Sent', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  sending: { label: 'Sending', pill: 'bg-amber-50 text-amber-700', dot: 'bg-amber-400' },
  draft: { label: 'Draft', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
  failed: { label: 'Failed', pill: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

export const SUBSCRIBER_STATUS = {
  subscribed: { label: 'Subscribed', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  unsubscribed: { label: 'Unsubscribed', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
};

/** Newsletter templates are email templates in the "marketing" category; `name` must be unique. */
export const templateNameFor = (subject, now = Date.now()) => {
  const base = String(subject || 'newsletter').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40) || 'newsletter';
  return `newsletter_${base}_${now.toString(36)}`;
};
