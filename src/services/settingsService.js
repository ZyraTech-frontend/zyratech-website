/**
 * Settings: public website details, and the super admin screens that change them (C-111).
 * Payment keys have their own calls in PaymentSettingsTab.
 */
import api from './api';

const data = (r) => r.data?.data;

const settingsService = {
  /** Public: { site: {...} } plus older groups. */
  getSettings: async () => data(await api.get('/settings/public')) || {},
  /** Super admin: { site, original } */
  getSite: async () => data(await api.get('/admin/settings/site')),
  saveSite: async (site) => data(await api.put('/admin/settings/site', { site })),
  uploadImage: async (file) => {
    const form = new FormData();
    form.append('image', file);
    return data(await api.post('/admin/settings/site/image', form)).url;
  },
};

export default settingsService;
