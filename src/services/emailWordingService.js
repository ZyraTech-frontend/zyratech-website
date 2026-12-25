/** The emails the API sends: wording, preview, test and brand (super admin, C-105). */
import api from './api';

const data = (r) => r.data?.data;
const at = (name) => `/admin/email-templates/system/${encodeURIComponent(name)}`;

const emailWordingService = {
  list: async () => { const rows = data(await api.get('/admin/email-templates/system')); return Array.isArray(rows) ? rows : []; },
  get: async (name) => data(await api.get(at(name))),
  save: async (name, content) => data(await api.put(at(name), { content })),
  reset: async (name) => data(await api.delete(at(name))),
  preview: async (name, content) => data(await api.post(`${at(name)}/preview`, { content })),
  sendTest: async (name, content) => data(await api.post(`${at(name)}/test`, { content })),
  getBrand: async () => data(await api.get('/admin/email-templates/brand')),
  saveBrand: async (brand) => data(await api.put('/admin/email-templates/brand', { brand })),
};

export default emailWordingService;
