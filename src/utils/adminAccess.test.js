import { describe, it, expect } from 'vitest';
import { requiredAccessFor, canOpenPath, canUseKey } from './adminAccess';

const media = { role: 'admin', permissions: ['blog_articles', 'gallery'] };
const training = { role: 'admin', permissions: ['training_courses', 'enrollments'] };
const cao = { role: 'admin', permissions: ['transactions', 'jobs', 'job_applications', 'messages'] };
const none = { role: 'admin', permissions: [] };
const superAdmin = { role: 'super_admin', permissions: [] };

describe('admin access map (D-023)', () => {
  it('maps pages to the key the server checks', () => {
    expect(requiredAccessFor('/admin/payments/REF-1')).toBe('transactions');
    expect(requiredAccessFor('/admin/jobs/applications/9')).toBe('job_applications');
    expect(requiredAccessFor('/admin/jobs/new')).toBe('jobs');
    expect(requiredAccessFor('/admin/training/applications/3')).toBe('enrollments');
    expect(requiredAccessFor('/admin/training/edit/3')).toBe('training_courses');
    expect(requiredAccessFor('/admin/content/hero/add')).toBe('content');
    expect(requiredAccessFor('/admin/project-requests/4')).toBe('projects');
    expect(requiredAccessFor('/admin/users/new')).toBe('super');
    expect(requiredAccessFor('/admin/dashboard')).toBeNull();
    expect(requiredAccessFor('/admin/profile')).toBeNull();
  });

  it('shows each department only its own sections', () => {
    expect(canOpenPath('/admin/blog', media)).toBe(true);
    expect(canOpenPath('/admin/payments', media)).toBe(false);
    expect(canOpenPath('/admin/course-applications', training)).toBe(true);
    expect(canOpenPath('/admin/payments', training)).toBe(false);
    expect(canOpenPath('/admin/contact-inquiries', cao)).toBe(true);
    expect(canOpenPath('/admin/blog', cao)).toBe(false);
  });

  it('lets every admin open the dashboard and profile, even with no keys', () => {
    expect(canOpenPath('/admin/dashboard', none)).toBe(true);
    expect(canOpenPath('/admin/profile', none)).toBe(true);
    expect(canOpenPath('/admin/blog', none)).toBe(false);
  });

  it('keeps super-only pages away from regular admins and opens everything to super admins', () => {
    expect(canOpenPath('/admin/users', cao)).toBe(false);
    expect(canOpenPath('/admin/settings', media)).toBe(false);
    expect(canOpenPath('/admin/users', superAdmin)).toBe(true);
    expect(canOpenPath('/admin/payments', superAdmin)).toBe(true);
    expect(canUseKey('super', { role: 'Super Admin' })).toBe(true);
  });
});
