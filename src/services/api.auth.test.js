import { describe, it, expect, vi, beforeEach } from 'vitest';

// Fake axios: api.js creates its client at import time; refreshes go through axios.post
const post = vi.fn();
vi.mock('axios', () => {
  const client = { interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } } };
  return { default: { create: vi.fn(() => client), post: (...a) => post(...a) } };
});

describe('sign-in tokens (D-025)', () => {
  beforeEach(() => {
    vi.resetModules();
    post.mockReset();
    localStorage.clear();
  });

  it('removes old tokens from browser storage on load and never writes new ones', async () => {
    localStorage.setItem('adminToken', 'old');
    localStorage.setItem('token', 'old');
    localStorage.setItem('refreshToken', 'old');
    const api = await import('./api');
    expect(localStorage.getItem('adminToken')).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('refreshToken')).toBeNull();

    api.storeAuthTokens('access-1', 'refresh-ignored');
    expect(api.getStoredToken()).toBe('access-1');
    expect(api.getStoredRefreshToken()).toBeNull();
    expect(Object.keys(localStorage)).not.toContain('token');
    expect(Object.keys(localStorage)).not.toContain('refreshToken');
  });

  it('renews from the cookie once, even when asked several times at the same moment', async () => {
    let resolve;
    post.mockReturnValue(new Promise((r) => (resolve = r)));
    const api = await import('./api');
    const a = api.refreshAccessToken();
    const b = api.refreshAccessToken();
    resolve({ data: { data: { token: 'access-2' } } });
    expect(await a).toBe('access-2');
    expect(await b).toBe('access-2');
    expect(post).toHaveBeenCalledTimes(1);
    const [, body, config] = post.mock.calls[0];
    expect(body).toEqual({});
    expect(config.withCredentials).toBe(true);
    expect(api.getStoredToken()).toBe('access-2');
  });

  it('clearAuthStorage forgets the token and the remembered user', async () => {
    const api = await import('./api');
    api.storeAuthTokens('access-3');
    localStorage.setItem('user', '{"id":"u1"}');
    api.clearAuthStorage();
    expect(api.getStoredToken()).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
  });
});
