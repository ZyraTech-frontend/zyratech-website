import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let loc;
const geo = { getCurrentPosition: vi.fn() };
const spot = { coords: { latitude: 6.0941234567, longitude: -0.2591, accuracy: 18.4 } };
beforeEach(async () => {
  vi.resetModules();
  geo.getCurrentPosition.mockReset();
  vi.stubGlobal('navigator', { geolocation: geo });
  loc = await import('./clientLocation');
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('the admin location (C-120)', () => {
  it('sends nothing until the person shares it, then coordinates, accuracy and age', async () => {
    expect(loc.locationHeaders()).toEqual({});
    geo.getCurrentPosition.mockImplementation((ok) => ok(spot));
    await Promise.all([loc.ensureLocation(), loc.ensureLocation()]);
    expect(geo.getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(loc.locationHeaders()).toEqual({ 'X-Client-Location': '6.094123,-0.259100,18,0' });
    expect(JSON.stringify(localStorage)).not.toContain('6.09');
    loc.forgetLocation();
    expect(loc.hasLocation()).toBe(false);
  });

  it('says why it failed: refused is final, no GPS tries Wi-Fi', async () => {
    geo.getCurrentPosition.mockImplementation((_ok, no) => no({ code: 1 }));
    await expect(loc.ensureLocation()).rejects.toMatchObject({ code: 'denied' });
    expect(geo.getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(loc.locationReason()).toBe('denied');
    geo.getCurrentPosition.mockImplementation((ok, no, o) => (o.enableHighAccuracy ? no({ code: 3 }) : ok(spot)));
    await loc.ensureLocation();
    expect(loc.locationReason()).toBeNull();
  });

  it('signing out never waits long, and a question nobody answers ends', async () => {
    vi.useFakeTimers();
    geo.getCurrentPosition.mockImplementation(() => {});
    const quick = loc.tryLocation(3000);
    await vi.advanceTimersByTimeAsync(3000);
    expect(await quick).toBeNull();
    await vi.advanceTimersByTimeAsync(45000);
    expect(loc.locationReason()).toBe('unanswered');
  });
});
