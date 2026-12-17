// Course dates and duration (C-063). Mirrors the API's training-courses/schedule.ts so the admin form
// shows exactly the duration the API saves and the public site displays.

const DAY = 24 * 60 * 60 * 1000;

export function toDay(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** Inclusive: under 2 weeks in days, under 13 weeks in weeks, otherwise in months. */
export function durationFromDates(start, end) {
  const s = toDay(start);
  const e = toDay(end);
  if (!s || !e || e < s) return '';
  const days = Math.round((e - s) / DAY) + 1;
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  if (days < 14) return plural(days, 'day');
  if (days < 91) return plural(Math.round(days / 7), 'week');
  return plural(Math.round(days / 30.44), 'month');
}

/** "2027-01-12" -> "12 Jan 2027" */
export function formatCourseDate(value) {
  const d = toDay(value);
  return d ? d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
}
