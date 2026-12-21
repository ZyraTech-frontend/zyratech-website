import { describe, it, expect } from 'vitest';
import { csvCell, matchesSubscriber, subscriberStats, subscribersCsv, templateNameFor, textToEmailHtml, textToPlain } from './newsletterView';

describe('newsletterView', () => {
  it('counts across every subscriber', () => {
    const now = new Date('2026-12-18T12:00:00Z').getTime();
    const list = [
      { status: 'subscribed', createdAt: '2026-12-17T10:00:00Z' },
      { status: 'subscribed', createdAt: '2026-11-09T10:00:00Z' },
      { status: 'unsubscribed', createdAt: '2026-12-14T10:00:00Z' },
    ];
    expect(subscriberStats(list, now)).toEqual({ total: 3, subscribed: 2, unsubscribed: 1, thisWeek: 2 });
  });

  it('builds a safe CSV', () => {
    expect(csvCell('a"b')).toBe('"a""b"');
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    const csv = subscribersCsv([{ email: 'yaw.test@example.com', name: 'Yaw, Test', status: 'subscribed', createdAt: '2026-12-01T10:00:00Z' }]);
    expect(csv.split('\r\n')[1]).toBe('"yaw.test@example.com","Yaw, Test","subscribed","2026-12-01"');
  });

  it('turns typed text into escaped email HTML', () => {
    const html = textToEmailHtml('Hello <b>all</b>\nline two\n\n## News\n\n- One\n- Two');
    expect(html).toContain('Hello &lt;b&gt;all&lt;/b&gt;<br>line two');
    expect(html).toContain('>News</h2>');
    expect(html).toContain('<li style="margin:4px 0">One</li>');
    expect(html).not.toContain('<b>');
    expect(textToPlain('## News\nHi')).toBe('News\nHi');
  });

  it('search and template names', () => {
    expect(matchesSubscriber({ email: 'ama.test@example.com', name: null }, 'AMA')).toBe(true);
    expect(matchesSubscriber({ email: 'x@example.com' }, 'ama')).toBe(false);
    expect(templateNameFor('December news!', 36)).toBe('newsletter_december_news_10');
  });
});
