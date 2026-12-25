import axios from 'axios';
import { forgetLocation, locationHeaders } from './clientLocation';

// API base URL comes from the build (Amplify branch settings / amplify.yml). Only stray ')' and whitespace are cleaned;
// staging URLs are NOT rewritten to production (see docs/platform/guides/staging.md).
const rawBaseURL = /* global __API_BASE_URL__ */ (typeof __API_BASE_URL__ !== 'undefined' && __API_BASE_URL__) || import.meta.env.VITE_API_BASE_URL || 'https://api.zyratechhub.com/api';
const baseURL = (rawBaseURL || '')
  .replace(/\)+$/, '')
  .trim() || 'https://api.zyratechhub.com/api';

const api = axios.create({
  baseURL,
  // D-025: the browser sends the httpOnly refresh cookie to /api/auth on the API host
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request/response details are logged only in local development (C-014). Never log tokens.
const DEBUG = import.meta.env.DEV;
if (DEBUG) console.log('[API Config] Using baseURL:', baseURL);

// ─── Sign-in tokens (D-025, C-013) ───────────────────────────
// The access token lives only in memory, so a script injected into the page cannot find it in
// browser storage. The 7-day refresh token is an httpOnly cookie the API sets and reads; this
// code never sees it. After a reload the access token is restored from the cookie.
const LEGACY_TOKEN_KEYS = ['adminToken', 'token', 'refreshToken'];
let accessToken = null;

const purgeLegacyTokens = () => {
  try {
    LEGACY_TOKEN_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    /* storage unavailable */
  }
};
purgeLegacyTokens();

// True when this browser had a signed-in user (the non-secret 'user' record is kept for display)
const hasSessionHint = () => {
  try {
    return !!localStorage.getItem('user');
  } catch {
    return false;
  }
};

// Helper to get the active access token (memory only)
export const getStoredToken = () => accessToken;

// Kept for older callers: the refresh token is never readable by the page any more
export const getStoredRefreshToken = () => null;

// Helper to store the access token; any refresh token argument is ignored (it is a cookie now)
export const storeAuthTokens = (token) => {
  if (token) accessToken = token;
  purgeLegacyTokens();
};

// Helper to clear all authentication data
export const clearAuthStorage = () => {
  accessToken = null;
  forgetLocation();
  purgeLegacyTokens();
  try {
    localStorage.removeItem('user');
  } catch {
    /* storage unavailable */
  }
};

// One renewal at a time: the API rotates the cookie on every refresh, so two parallel refreshes
// would make the second one fail and sign the admin out.
let refreshPromise = null;
export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${baseURL}/auth/refresh`, {}, { withCredentials: true })
      .then((res) => {
        const token = res.data?.data?.token || res.data?.token;
        if (!token) throw new Error('No token returned from refresh');
        accessToken = token;
        return token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const isAuthEndpoint = (url = '') => /\/auth\/(login|refresh|logout|2fa\/verify|2fa\/recover(?!y)|forgot-password|reset-password)/.test(url);

// Five states — Offline: don't send requests without a connection; fail fast with a clear, recognisable error
// (code OFFLINE) that ErrorState shows as "You're offline" and DataState uses to keep loaded content on screen.
api.interceptors.request.use((config) => {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const offlineError = new Error('You are offline. Connect to the internet and try again.');
    offlineError.code = 'OFFLINE';
    offlineError.config = config;
    return Promise.reject(offlineError);
  }
  return config;
});

// Request interceptor to attach bearer token
api.interceptors.request.use(
  async (config) => {
    // After a page reload the access token is gone from memory: restore it from the cookie once
    // before sending, instead of letting the first requests fail with 401.
    if (!accessToken && hasSessionHint() && !isAuthEndpoint(config.url)) {
      try {
        await refreshAccessToken();
      } catch {
        /* the 401 handling below decides what happens */
      }
    }
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Where an admin signs in, signs out or changes something (C-120). Visitors are never asked for a location.
    if ((token || isAuthEndpoint(config.url)) && !/^get$/i.test(config.method || 'get')) {
      Object.assign(config.headers, locationHeaders());
    }

    // Let the browser set multipart/form-data boundary automatically for FormData
    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    if (DEBUG) console.log('[api.interceptor] Request to:', config.url);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for token refresh and error extraction
api.interceptors.response.use(
  (response) => {
    if (DEBUG) console.log('[api.interceptor] Response received:', {
      status: response.status,
      url: response.config.url,
      dataKeys: Object.keys(response.data)
    });
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    console.error('[api.interceptor] Error response:', {
      status: error.response?.status,
      url: error.config?.url,
      error: error.response?.data?.error || error.message
    });

    // The API sends { error: { code, message } }. Many pages read data.message, so copy it across
    // (C-062): every page then shows the API's own message instead of a generic one.
    const body = error.response?.data;
    if (body && typeof body === 'object' && body.error && typeof body.error === 'object') {
      if (!body.message && body.error.message) body.message = body.error.message;
      if (!body.code && body.error.code) body.code = body.error.code;
    }

    // Attach human-readable error message from backend
    const serverMessage =
      error.response?.data?.error?.message ||
      error.response?.data?.message ||
      (typeof error.response?.data?.error === 'string' ? error.response.data.error : '') ||
      error.message;
    error.userMessage = serverMessage;

    // Handle 401 Unauthorized (token expired or invalid)
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // Login, refresh and similar calls are not retried; anything else gets one renewal attempt
      if (isAuthEndpoint(originalRequest.url)) {
        if (!originalRequest.url?.includes('/auth/login')) {
          clearAuthStorage();
          if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin') && !window.location.pathname.includes('/admin/login')) {
            window.location.href = '/admin/login';
          }
        }
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        // Shared, one-at-a-time renewal from the httpOnly cookie (D-025)
        const newToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        clearAuthStorage();
        if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin') && !window.location.pathname.includes('/admin/login')) {
          window.location.href = '/admin/login';
        }
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
