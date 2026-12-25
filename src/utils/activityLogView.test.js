import { describe, expect, it } from 'vitest';
import { browserOf, changeRows, dayLabel, groupByDay, placeOf, networkOf, whereOf, timeAgo } from './activityLogView';

const now = new Date('2026-12-18T12:00:00');

describe('activity log view helpers', () => {
  it('timeAgo and dayLabel', () => {
    expect(timeAgo('2026-12-18T11:58:00', now)).toBe('2 min ago');
    expect(timeAgo('2026-12-18T09:00:00', now)).toBe('3 h ago');
    expect(timeAgo('2026-12-17T08:00:00', now)).toBe('Yesterday');
    expect(dayLabel('2026-12-18T01:00:00', now)).toBe('Today');
    expect(dayLabel('2026-12-17T23:00:00', now)).toBe('Yesterday');
  });

  it('groups logs by day in order', () => {
    const g = groupByDay([{ timestamp: '2026-12-18T10:00:00' }, { timestamp: '2026-12-18T09:00:00' }, { timestamp: '2026-12-16T09:00:00' }], now);
    expect(g.map((x) => [x.label, x.items.length])).toEqual([['Today', 2], [dayLabel('2026-12-16T09:00:00', now), 1]]);
  });

  it('turns logged changes into readable rows', () => {
    expect(changeRows('{"method":"PATCH","path":"/api/admin/settings","fields":["siteName","logo"]}')).toEqual([
      { label: 'Request', value: 'PATCH' },
      { label: 'Address', value: '/api/admin/settings' },
      { label: 'Fields changed', value: 'siteName, logo' },
    ]);
    expect(changeRows({ assignedTo: 'Ama Test', assignedToId: 'u1' })).toEqual([{ label: 'Assigned to', value: 'Ama Test' }]);
    expect(changeRows('not json')).toEqual([{ label: 'Details', value: 'not json' }]);
    expect(changeRows(null)).toEqual([]);
  });

  it('place and browser text', () => {
    expect(placeOf({ city: 'Accra', country: 'Ghana' })).toBe('Accra, Ghana');
    expect(placeOf({})).toBeNull();
    expect(browserOf({ browserName: 'Chrome', browserVersion: '156' })).toBe('Chrome 156');
  });

  it('the exact spot, how exact it is, and a map link', () => {
    const changes = '{"fields":["title"],"clientLocation":{"accuracyMeters":18,"ageSeconds":130}}';
    expect(whereOf({ latitude: 6.0941, longitude: -0.2591, details: { changes } })).toEqual({
      coordinates: '6.094100, -0.259100', mapUrl: 'https://www.google.com/maps/search/?api=1&query=6.094100%2C-0.259100',
      accuracy: 'Within about 18 m', rough: false, age: 'Read 2 min before this action',
    });
    expect(whereOf({ latitude: 5, longitude: 0, details: { changes: '{"clientLocation":{"accuracyMeters":4200}}' } })).toMatchObject({ accuracy: 'Within about 4.2 km', rough: true, age: null });
    expect(whereOf({ latitude: null, longitude: null })).toBeNull();
    expect(changeRows(changes)).toEqual([{ label: 'Fields changed', value: 'title' }]);
    expect(networkOf({ isp: 'Scancom Ltd.' })).toBe('MTN Ghana (Scancom Ltd.)');
  });
});
