/**
 * Course sign-up funnel events for Google Analytics 4 (C-089, C-048 step 1).
 * Only these five event names and four parameters ever leave the browser. No names, emails,
 * phone numbers or free text: the website sends the page, the course and the step, nothing else.
 * Events go out only after the visitor presses Accept on the cookie notice (see utils/analytics.js).
 */
import { trackEvent } from './analytics';

export const FUNNEL_EVENTS = {
  viewCourse: 'view_course',
  start: 'application_start',
  step: 'application_step',
  submit: 'application_submit',
  paid: 'payment_success',
};

const ALLOWED = ['course_id', 'course_title', 'step_name', 'step_number'];

/** Keeps only the allowed keys and trims text, so nothing personal can slip in by mistake. */
export const cleanParams = (params = {}) => {
  const out = {};
  ALLOWED.forEach((k) => {
    const v = params[k];
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v;
    else if (typeof v === 'string' && v.trim()) out[k] = v.trim().slice(0, 100);
  });
  return out;
};

export const trackFunnel = (name, params) => {
  if (!Object.values(FUNNEL_EVENTS).includes(name)) return;
  trackEvent(name, cleanParams(params));
};
