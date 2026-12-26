import { describe, it, expect } from 'vitest';
import { ADMIN_NAV, visibleNav, activeItem, matchesPath, flatItems } from './adminNav';
import { canOpenPath } from '../../../utils/adminAccess';

const navFor = (role, permissions = []) => visibleNav((p) => canOpenPath(p, { role, permissions }));

describe('admin navigation map', () => {
  it('super admin sees every section', () => {
    expect(navFor('super_admin').map((g) => g.id)).toEqual(ADMIN_NAV.map((g) => g.id));
  });

  it('a Training admin sees only Overview and Training', () => {
    const nav = navFor('admin', ['training_courses', 'enrollments']);
    expect(nav.map((g) => g.id)).toEqual(['overview', 'training']);
    expect(nav[0].items.map((i) => i.to)).toEqual(['/admin/dashboard']);
  });

  it('a CAO admin sees jobs and the inbox', () => {
    expect(navFor('admin', ['jobs', 'job_applications', 'partnerships', 'messages']).map((g) => g.id))
      .toEqual(['overview', 'jobs', 'inbox']);
  });

  it('finds the current page, longest match first', () => {
    const nav = navFor('super_admin');
    expect(activeItem(nav, '/admin/newsletter/templates').item.label).toBe('Email templates');
    expect(activeItem(nav, '/admin/payments/ZT-1').group.id).toBe('payments');
    expect(activeItem(nav, '/admin/unknown')).toBeNull();
    expect(matchesPath('/admin/jobs-x', '/admin/jobs')).toBe(false);
  });

  it('flattens pages for shortcuts', () => {
    const items = flatItems(navFor('admin', ['projects']));
    expect(items.map((i) => i.label)).toEqual(['Dashboard', 'Projects', 'Project requests', 'Page text']);
  });
});
