// Course deadline, price and discount helpers (C-065). Mirror the API's training-courses/courseRules.ts.

const DAY = 24 * 60 * 60 * 1000;

export function toDay(value) {
  if (!value) return null;
  const text = String(value).trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(text);
  if (iso) return new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3]));
  const d = new Date(text.replace(/(\d+)(st|nd|rd|th)\b/i, '$1') + ' UTC');
  return Number.isNaN(d.getTime()) ? null : new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** "2027-01-12" -> "12 Jan 2027"; text that is not a date is returned as it is. */
export function formatCourseDate(value) {
  const d = toDay(value);
  if (!d) return value ? String(value) : '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export const parseAmount = (value) => {
  const n = Number(String(value ?? '').replace(/GHS|GH₵|GH¢|₵|,|\s/gi, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
};

const money = (n) => `GHS ${Number(n).toLocaleString('en-GH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

/** Admin form preview: "GHS 2,240" for price 2800 and 20 %, else ''. */
export function discountPreview(price, percent) {
  const base = parseAmount(price);
  const p = Number(percent);
  if (base === null || !Number.isInteger(p) || p < 1 || p > 90) return '';
  return money(Math.round(base * (100 - p)) / 100);
}

/**
 * What to show and charge for a course. Uses the API's activeDiscountPercent (it knows when the
 * discount ends). { pay, was, percent, endsAt, payAmount } - was/percent only while a discount is on.
 */
export function coursePriceInfo(course) {
  const base = parseAmount(course?.price);
  const percent = Number(course?.activeDiscountPercent || 0);
  if (base === null) return { pay: course?.price || '', was: '', percent: 0, endsAt: '', payAmount: null };
  if (percent > 0) {
    const payAmount = Math.round(base * (100 - percent)) / 100;
    return { pay: money(payAmount), was: money(base), percent, endsAt: course?.discountEndsAt || '', payAmount };
  }
  return { pay: money(base), was: '', percent: 0, endsAt: '', payAmount: base };
}

/** True from the day after the application deadline (the API also hides closed courses). */
export function isDeadlinePassed(course, now = new Date()) {
  const d = toDay(course?.applicationDeadline || null);
  return !!d && now.getTime() >= d.getTime() + DAY;
}

/** The API's answer for a course past its deadline (C-107): { title, applicationDeadline }, or null for any other error. */
export function closedCourseOf(error) {
  const e = error?.response?.data?.error;
  return e?.code === 'COURSE_EXPIRED' ? { title: e.details?.title || '', applicationDeadline: e.details?.applicationDeadline || '' } : null;
}
