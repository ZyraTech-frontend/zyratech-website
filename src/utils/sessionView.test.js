import { describe, it, expect } from 'vitest';
import { deviceName, markSessions } from './sessionView';

const WIN_EDGE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0';
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const MAC_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

describe('sessionView', () => {
  it('names devices', () => {
    expect(deviceName(WIN_EDGE)).toBe('Edge on Windows');
    expect(deviceName(IPHONE)).toBe('Safari on iOS');
    expect(deviceName(MAC_CHROME)).toBe('Chrome on macOS');
    expect(deviceName('')).toBe('Unknown device');
  });

  it('sorts newest first and marks only the newest matching one as this browser', () => {
    const rows = markSessions([
      { id: 'a', userAgent: WIN_EDGE, updatedAt: '2026-12-10T10:00:00Z' },
      { id: 'b', userAgent: IPHONE, updatedAt: '2026-12-18T10:00:00Z' },
      { id: 'c', userAgent: WIN_EDGE, updatedAt: '2026-12-17T10:00:00Z' },
    ], WIN_EDGE);
    expect(rows.map((r) => r.id)).toEqual(['b', 'c', 'a']);
    expect(rows.filter((r) => r.current).map((r) => r.id)).toEqual(['c']);
    expect(rows[0].phone).toBe(true);
  });
});
