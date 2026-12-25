/**
 * Authentication Service
 * Complete implementation of all 23 endpoints from the ZyraTech API Authentication Module.
 * No mock fallbacks — directly calls the production backend.
 */

import api, { clearAuthStorage, storeAuthTokens, refreshAccessToken } from './api';
import { tryLocation } from './clientLocation';

export const authService = {
  // 1. Register User
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // 2. Primary Login
  login: async (email, password) => {
    await tryLocation(); // C-120: the API refuses a sign-in without one
    const response = await api.post('/auth/login', { email, password });
    const payload = response.data?.data || response.data;
    if (payload?.token) {
      storeAuthTokens(payload.token, payload.refreshToken);
    }
    // Store tempToken if 2FA is required (for the verify step)
    if (payload?.tempToken) {
      localStorage.setItem('tempToken', payload.tempToken);
    }
    return payload;
  },

  // 3. Get Current User / Session Check
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data?.data || response.data;
  },

  // 4. Refresh Token — the refresh token is an httpOnly cookie (D-025); this just renews the access token
  refreshToken: async () => {
    const token = await refreshAccessToken();
    return { token };
  },

  // 5. Logout
  logout: async () => {
    try {
      await tryLocation(3000); // signing out never waits long for it
      await api.post('/auth/logout');
    } catch (_err) {
      // Even if server call fails (e.g. network offline), always clear local storage
    } finally {
      clearAuthStorage();
    }
  },

  // 6. Forgot Password (Request reset email)
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  // 7. Reset Password (via token from reset link)
  resetPassword: async (token, newPassword) => {
    const response = await api.post('/auth/reset-password', { token, newPassword });
    return response.data;
  },

  // 8. Change Password (Forced change on first login or user profile)
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.post('/auth/change-password', { currentPassword, newPassword });
    return response.data?.data || response.data;
  },

  // 9. Verify Email (Token from verification email)
  verifyEmail: async (token) => {
    const response = await api.post('/auth/verify-email', { token });
    return response.data;
  },

  // 10. Resend Email Verification
  resendVerification: async (email) => {
    const response = await api.post('/auth/resend-verification', { email });
    return response.data;
  },

  // 11. Generate 2FA Setup (Secret / QR Code)
  generate2FA: async () => {
    const response = await api.post('/auth/2fa/generate', {});
    return response.data?.data || response.data;
  },

  // 12. Verify 2FA Code (accepts code and optional tempToken, or an object with both)
  verify2FACode: async (codeOrOptions, tempTokenParam) => {
    // Support both calling patterns:
    // 1. verify2FACode(code) - for compatibility, gets tempToken from localStorage
    // 2. verify2FACode(tempToken, code) - new pattern
    // 3. verify2FACode({tempToken, code}) - object pattern
    await tryLocation();
    let tempToken, code;
    
    if (typeof codeOrOptions === 'object') {
      // Object pattern: {tempToken, code}
      tempToken = codeOrOptions.tempToken;
      code = codeOrOptions.code;
    } else if (tempTokenParam) {
      // Two parameter pattern: (tempToken, code)
      tempToken = codeOrOptions;
      code = tempTokenParam;
    } else {
      // Single parameter pattern: (code) - get tempToken from storage
      code = codeOrOptions;
      tempToken = localStorage.getItem('tempToken');
    }
    
    const response = await api.post('/auth/2fa/verify', { tempToken, token: code });
    const payload = response.data?.data || response.data;
    
    // Clear temp token after successful verification
    localStorage.removeItem('tempToken');
    
    // Store the real auth tokens
    if (payload?.token) {
      storeAuthTokens(payload.token, payload.refreshToken);
    }
    
    return payload;
  },

  // 12b. Sign in with a one-time recovery code when the phone is lost (C-100).
  // replaceDevice: also turns the old phone off, so a new one is set up straight away.
  recover2FA: async (recoveryCode, replaceDevice) => {
    await tryLocation();
    const response = await api.post('/auth/2fa/recover', { tempToken: localStorage.getItem('tempToken'), recoveryCode, replaceDevice });
    localStorage.removeItem('tempToken');
    return response.data?.data || response.data;
  },

  // 12c. Make 10 new recovery codes (the old ones stop working). Needs a current app code.
  createRecoveryCodes: async (code) => {
    const response = await api.post('/auth/2fa/recovery-codes', { token: code });
    return response.data?.data?.codes || [];
  },

  // 13. Enable 2FA
  enable2FA: async (code) => {
    const response = await api.post('/auth/2fa/enable', { token: code });
    return response.data?.data || response.data;
  },

  // 14. Disable 2FA
  disable2FA: async (code) => {
    const response = await api.post('/auth/2fa/disable', { code });
    return response.data?.data || response.data;
  },

  // 15. Google OAuth Exchange
  oauthGoogle: async (token) => {
    const response = await api.post('/auth/oauth/google', { token });
    const payload = response.data?.data || response.data;
    if (payload?.token) {
      storeAuthTokens(payload.token, payload.refreshToken);
    }
    return payload;
  },

  // 16. GitHub OAuth Exchange
  oauthGithub: async (code) => {
    const response = await api.post('/auth/oauth/github', { code });
    const payload = response.data?.data || response.data;
    if (payload?.token) {
      storeAuthTokens(payload.token, payload.refreshToken);
    }
    return payload;
  },

  // 17. LinkedIn OAuth Exchange
  oauthLinkedin: async (code) => {
    const response = await api.post('/auth/oauth/linkedin', { code });
    const payload = response.data?.data || response.data;
    if (payload?.token) {
      storeAuthTokens(payload.token, payload.refreshToken);
    }
    return payload;
  },

  // 18. Update Profile Data (PUT /api/auth/profile)
  updateProfile: async (profileData) => {
    // Send clean payload matching backend schema with name synchronization
    const payload = {};
    if (profileData.firstName !== undefined) payload.firstName = profileData.firstName?.trim();
    if (profileData.lastName !== undefined) payload.lastName = profileData.lastName?.trim();
    if (profileData.phone !== undefined) payload.phone = profileData.phone?.trim();
    if (profileData.location !== undefined) payload.location = profileData.location?.trim();
    if (profileData.bio !== undefined) payload.bio = profileData.bio?.trim();
    if (profileData.department !== undefined) payload.department = profileData.department?.trim();

    // Only include avatar if it's a valid remote URL (never base64)
    if (profileData.avatar && /^https?:\/\//i.test(profileData.avatar)) {
      payload.avatar = profileData.avatar;
    }

    const response = await api.put('/auth/profile', payload);
    return response.data?.data || response.data;
  },

  // 18b. Upload User Avatar (POST /api/auth/profile/avatar)
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/auth/profile/avatar', formData);
    return response.data?.data || response.data;
  },

  // 19. Update Notification Preferences
  updateNotificationPreferences: async (preferences) => {
    const response = await api.put('/auth/profile/notifications', preferences);
    return response.data?.data || response.data;
  },

  // 20. Get Active Sessions
  getActiveSessions: async () => {
    const response = await api.get('/auth/sessions');
    return response.data?.data || response.data;
  },

  // 21. Revoke All Sessions (except current)
  revokeAllSessions: async () => {
    const response = await api.delete('/auth/sessions');
    return response.data;
  },

  // 22. Revoke Specific Session
  revokeSession: async (sessionId) => {
    const response = await api.delete(`/auth/sessions/${sessionId}`);
    return response.data;
  },

  // 23. Submit KYC Documents (multipart/form-data)
  submitKyc: async (formData) => {
    const response = await api.post('/auth/submit-kyc', formData);
    return response.data?.data || response.data;
  }
};

export default authService;
