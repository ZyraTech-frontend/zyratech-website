/**
 * Newsletter Service
 * Handles newsletter subscription and management
 */

import api from './api';

const newsletterService = {
  /**
   * Subscribe email to newsletter
   * POST /api/newsletter/subscribe
   * 
   * @param {string} email - Email address to subscribe (required)
   * @param {string} name - Optional name of subscriber
   * @returns {Promise<Object>} Subscription response
   */
  subscribe: async (email, name = '') => {
    const response = await api.post('/newsletter/subscribe', {
      email,
      ...(name && { name })
    });
    return response.data;
  },

  /**
   * One page of subscribers (admin). GET /api/admin/newsletter?page&limit&status&search
   * status: "subscribed" | "unsubscribed". Returns { data, pagination }.
   */
  getSubscribers: async (page = 1, limit = 100, status = null, search = null) => {
    const params = { page, limit };
    if (status) params.status = status;
    if (search) params.search = search;
    const response = await api.get('/admin/newsletter/', { params });
    const payload = response.data?.data;
    return {
      data: Array.isArray(payload) ? payload : (payload?.data || []),
      pagination: payload?.pagination || null,
    };
  },

  /** Every subscriber (pages of 100, up to 2,000) so the counts cover everyone (C-082). */
  getAllSubscribers: async () => {
    const all = [];
    for (let page = 1; page <= 20; page += 1) {
      const { data, pagination } = await newsletterService.getSubscribers(page, 100);
      all.push(...data);
      const pages = pagination?.totalPages || pagination?.pages || 1;
      if (page >= pages || data.length < 100) break;
    }
    return all;
  },

  /** How many people a newsletter goes to. */
  countSubscribed: async () => {
    const { data, pagination } = await newsletterService.getSubscribers(1, 1, 'subscribed');
    return pagination?.total ?? data.length;
  },

  /** The branded email with markers for the subject and message, for the preview (C-146). */
  getLayout: async () => {
    const response = await api.get('/admin/newsletter/layout');
    return response.data?.data;
  },

  /** Sends it to the signed-in admin only (C-146). */
  sendTest: async (subject, content, plainTextContent) => {
    const response = await api.post('/admin/newsletter/test', { subject, content, plainTextContent });
    return response.data?.data;
  },

  /** PATCH /api/admin/newsletter/:id/status — "subscribed" | "unsubscribed". */
  setStatus: async (id, status) => {
    const response = await api.patch(`/admin/newsletter/${id}/status`, { status });
    return response.data?.data || response.data;
  },

  /** Sent newsletters. GET /api/admin/newsletter/campaigns */
  getCampaigns: async (page = 1, limit = 100) => {
    const response = await api.get('/admin/newsletter/campaigns', { params: { page, limit } });
    const payload = response.data?.data;
    return Array.isArray(payload) ? payload : (payload?.data || []);
  },

  /**
   * Unsubscribe email from newsletter
   * POST /api/newsletter/unsubscribe
   * 
   * @param {string} email - Email address to unsubscribe
   * @param {string} token - Signature from the link in our email
   * @returns {Promise<Object>} Unsubscribe response
   */
  unsubscribe: async (email, token) => {
    // token comes from the signed link in our emails (C-050)
    const response = await api.post('/newsletter/unsubscribe', {
      email,
      token
    });
    return response.data;
  },

  /**
   * Send a newsletter to everyone subscribed. POST /api/admin/newsletter/send
   * The API sends in the background and returns { id, subject, totalRecipients, status }.
   */
  sendNewsletter: async (subject, content, plainTextContent) => {
    const response = await api.post('/admin/newsletter/send', { subject, content, plainTextContent });
    return response.data?.data || response.data;
  },
};

export default newsletterService;