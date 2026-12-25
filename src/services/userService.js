/**
 * User Service
 * Manage users and roles
 */

import api from './api';

export const userService = {
  // Get all users (super admin)
  getAllUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data.data;
  },

  // Get single user
  getUser: async (id) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data.data;
  },

  // Create user (super admin)
  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data?.data?.user || response.data?.data || response.data;
  },

  // Change an admin's access: needs a reason (kept in the activity log). Super admin only.
  updatePermissions: async (id, permissions, reason) => {
    const response = await api.put(`/admin/users/${id}/permissions`, { permissions, reason });
    return response.data?.data || response.data;
  },

  // KYC review (Q-012). The document link is private and expires after 15 minutes.
  getKyc: async (id) => {
    const response = await api.get(`/admin/users/${id}/kyc`);
    return response.data?.data || response.data;
  },

  // decision: 'verified' | 'rejected'; a reason is required to reject.
  reviewKyc: async (id, decision, reason) => {
    const response = await api.put(`/admin/users/${id}/kyc`, reason ? { decision, reason } : { decision });
    return response.data?.data || response.data;
  },

  // Lost phone and recovery codes (C-100). Super admin only, never your own account.
  resetTwoFactor: async (id, reason) => {
    const response = await api.put(`/admin/users/${id}/2fa/reset`, { reason });
    return response.data?.data || response.data;
  },

  // Update user (super admin)
  updateUser: async (id, userData) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data?.data?.user || response.data?.data || response.data;
  },

  // Change user role (super admin)
  changeUserRole: async (id, role) => {
    const response = await api.patch(`/admin/users/${id}/role`, { role });
    return response.data.data;
  },

  // Deactivate user (super admin)
  deactivateUser: async (id, reason) => {
    const body = reason ? { reason } : {};
    const response = await api.put(`/admin/users/${id}/deactivate`, body);
    return response.data?.data || response.data;
  },

  // Activate user (super admin)
  activateUser: async (id) => {
    const response = await api.put(`/admin/users/${id}/activate`);
    return response.data?.data || response.data;
  },

  // Suspend user (super admin - alias to deactivateUser)
  suspendUser: async (id, reason) => {
    return userService.deactivateUser(id, reason);
  },

  // Delete user (super admin)
  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  // Get activity logs (super admin)
  getActivityLogs: async (params = {}) => {
    const response = await api.get('/admin/activity-logs', { params });
    return response.data.data;
  }
};

export default userService;
