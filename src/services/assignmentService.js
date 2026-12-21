/**
 * Assignment service (D-023 phase 4): a super admin gives each job application / course
 * application to one admin. The server decides who sees what; these calls are super admin only.
 *   kind 'job'    -> /admin/job-applications
 *   kind 'course' -> /admin/enrollments
 */
import api from './api';

const BASE = { job: '/admin/job-applications', course: '/admin/enrollments' };
const unwrap = (res) => res?.data?.data ?? res?.data ?? null;

export const assignmentService = {
  getAssignees: async (kind) => {
    const list = unwrap(await api.get(`${BASE[kind]}/assignees`));
    return Array.isArray(list) ? list : [];
  },
  assignOne: async (kind, id, assigneeId) =>
    unwrap(await api.put(`${BASE[kind]}/${id}/assign`, { assigneeId: assigneeId || null })),
  assignMany: async (kind, ids, assigneeId) =>
    unwrap(await api.post(`${BASE[kind]}/assign-bulk`, { ids, assigneeId: assigneeId || null })),
};

export default assignmentService;
