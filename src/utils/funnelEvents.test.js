import { describe, it, expect, vi, beforeEach } from 'vitest';

const sent = vi.hoisted(() => []);
vi.mock('./analytics', () => ({ trackEvent: (n, p) => sent.push([n, p]) }));
import { FUNNEL_EVENTS, cleanParams, trackFunnel } from './funnelEvents';

describe('funnel events (C-089)', () => {
  beforeEach(() => { sent.length = 0; });

  it('keeps only course and step details and drops anything personal', () => {
    expect(cleanParams({ course_id: 'c1', course_title: 'Python', step_number: 2, email: 'yaw.test@example.com', phone: '0200000000', fullName: 'Yaw Test' }))
      .toEqual({ course_id: 'c1', course_title: 'Python', step_number: 2 });
  });

  it('trims long text and ignores empty values', () => {
    const out = cleanParams({ course_title: 'x'.repeat(300), step_name: '   ' });
    expect(out.course_title.length).toBe(100);
    expect(out.step_name).toBeUndefined();
  });

  it('only sends the five known events', () => {
    trackFunnel('made_up_event', { course_id: 'c1' });
    trackFunnel(FUNNEL_EVENTS.submit, { course_id: 'c1', email: 'yaw.test@example.com' });
    expect(sent).toEqual([['application_submit', { course_id: 'c1' }]]);
  });
});
