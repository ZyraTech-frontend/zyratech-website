import { describe, it, expect } from 'vitest';
import { ADMIN_NAV, visibleNav, activeItem, matchesPath, flatItems } from './adminNav';
import { canOpenPath, ROLE_PRESETS } from '../../../utils/adminAccess';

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

  const pagesOf = (preset) => flatItems(navFor('admin', ROLE_PRESETS.find((p) => p.id === preset).keys)).map((i) => i.to);

  it('a CAO (HR) admin sees jobs, messages and payments, not partnerships (C-131, C-139)', () => {
    expect(pagesOf('cao')).toEqual(['/admin/dashboard', '/admin/jobs', '/admin/jobs/page-text', '/admin/contact-inquiries', '/admin/payments']);
  });

  it('only the CAO bundle opens payments (C-139)', () => {
    expect(ROLE_PRESETS.filter((p) => p.keys.includes('transactions')).map((p) => p.id)).toEqual(['cao']);
  });

  it('only the CAO bundle opens contact messages (C-133)', () => {
    expect(ROLE_PRESETS.filter((p) => p.keys.includes('messages')).map((p) => p.id)).toEqual(['cao']);
    ['media', 'training', 'software'].forEach((id) => expect(pagesOf(id)).not.toContain('/admin/contact-inquiries'));
  });

  it('a Media admin handles everything about partnerships: requests, page and stories (C-131)', () => {
    expect(pagesOf('media')).toEqual(expect.arrayContaining(['/admin/partnerships', '/admin/content/partnership', '/admin/content/page-text']));
    expect(pagesOf('media')).not.toContain('/admin/contact-inquiries');
  });

  it('the Software team has projects and the email setup, never the rest of Settings (C-138)', () => {
    expect(pagesOf('software')).toEqual(['/admin/dashboard', '/admin/projects', '/admin/project-requests', '/admin/projects/page-text', '/admin/settings/email/addresses', '/admin/settings/email/smtp']);
    const software = { role: 'admin', permissions: ['projects', 'settings'] };
    ['/admin/settings', '/admin/settings/email/templates', '/admin/users', '/admin/payments'].forEach((p) => expect(canOpenPath(p, software)).toBe(false));
    ['media', 'training', 'cao'].forEach((id) => expect(pagesOf(id).join()).not.toContain('settings'));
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
