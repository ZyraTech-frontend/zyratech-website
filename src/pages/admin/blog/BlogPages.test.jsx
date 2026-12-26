import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-redux', async () => (await import('../../../test/reduxStub')).default());
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../components/admin/common/ActivityPanel', () => ({ default: () => null }));
vi.mock('../../../components/pages/home/NewsletterHero', () => ({ default: () => null }));
vi.mock('../../../components/common/HrContactSection', () => ({ default: () => null }));
vi.mock('../../../hooks/useSEO', () => ({ default: () => {} }));
const auth = vi.hoisted(() => ({ role: 'super_admin', perms: [] }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: auth.role, userPermissions: auth.perms }) }));

const svc = vi.hoisted(() => ({ admin: [], pub: [], one: null, oneError: null, params: [], updates: [] }));
vi.mock('../../../services/blogService', async () => {
  const real = await vi.importActual('../../../services/blogService');
  const n = real.normalizeArticle;
  return {
    normalizeArticle: n,
    default: {
      getAdminArticles: (p) => { svc.params.push(p); return Promise.resolve({ data: svc.admin.map(n) }); },
      getAdminArticleById: () => Promise.resolve(n(svc.one)),
      getPublicArticles: () => Promise.resolve({ data: svc.pub.map(n) }),
      getPublicArticleBySlug: () => (svc.oneError ? Promise.reject(svc.oneError) : Promise.resolve(n(svc.one))),
      updateArticle: (id, changes) => { svc.updates.push([id, changes]); return Promise.resolve(null); },
      deleteArticle: () => Promise.resolve({}),
    },
  };
});

import BlogManagementPage from './BlogManagementPage';
import BlogPage from '../../public/blog';
import BlogDetailPage from '../../public/blog/detail';

const art = (i, extra = {}) => ({
  id: `b${i}`, title: `Article ${i}`, slug: `article-${i}`, excerpt: `About ${i}`, content: 'One.\n\nTwo.',
  tags: ['Tech Training'], status: 'published', author: 'ZyraTech Team',
  publishedAt: `2026-1${i % 2}-0${i}T10:00:00Z`, createdAt: `2026-1${i % 2}-0${i}T10:00:00Z`, ...extra,
});

describe('Blog (C-079)', () => {
  beforeEach(() => {
    auth.role = 'super_admin'; auth.perms = [];
    svc.params = []; svc.updates = []; svc.oneError = null;
    // 12 articles: more than one page, so the counts must cover all of them
    svc.admin = Array.from({ length: 12 }, (_, k) => art(k + 1, k >= 9 ? { status: 'draft', publishedAt: null } : {}));
  });

  it('admin: counts every article (one request, limit 100) and publishes a draft', async () => {
    render(<MemoryRouter><BlogManagementPage /></MemoryRouter>);
    expect(await screen.findAllByText(/Article 1\b/)).toBeTruthy();
    expect(svc.params).toEqual([{ page: 1, limit: 100 }]);
    expect(screen.getByRole('tab', { name: /Published\s*9/ })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /Drafts\s*3/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Drafts/ }));
    fireEvent.click(screen.getAllByRole('button', { name: /Actions for Article 1[0-2]/ })[0]);
    fireEvent.click(screen.getByRole('menuitem', { name: 'Publish' }));
    await waitFor(() => expect(svc.updates[0][1]).toEqual({ status: 'published' }));
  });

  it('admin without the blog permission cannot start a new article', async () => {
    auth.role = 'admin'; auth.perms = ['jobs'];
    render(<MemoryRouter><BlogManagementPage /></MemoryRouter>);
    const btn = await screen.findByRole('button', { name: /New article/ });
    expect(btn.disabled).toBe(true);
    expect(btn.getAttribute('title')).toMatch(/Blog articles permission/);
  });

  it('public: no sample articles when the blog is empty', async () => {
    svc.pub = [];
    render(<MemoryRouter><BlogPage /></MemoryRouter>);
    expect(await screen.findByText(/No articles yet/)).toBeTruthy();
    expect(screen.queryByText(/Transforming Education/)).toBeNull();
  });

  it('public: search finds the featured article too', async () => {
    svc.pub = [art(1, { tags: ['Tech Training', 'featured'], title: 'Why every business needs a website' }), art(2), art(3, { tags: ['Projects'] })];
    render(<MemoryRouter><BlogPage /></MemoryRouter>);
    expect(await screen.findByRole('link', { name: /Featured: Why every business/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Search articles'), { target: { value: 'business' } });
    expect(await screen.findByText('1 found')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Why every business needs a website' })).toBeTruthy();
  });

  it('public article: paragraphs, related from the same category, and a real not-found page', async () => {
    svc.one = art(1);
    svc.pub = [art(1), art(2, { tags: ['Projects'] }), art(3)];
    const { unmount } = render(<MemoryRouter initialEntries={['/blog/article-1']}><Routes><Route path="/blog/:slug" element={<BlogDetailPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole('heading', { level: 1, name: 'Article 1' })).toBeTruthy();
    expect(screen.getByText('One.')).toBeTruthy();
    expect(screen.getByText('Two.')).toBeTruthy();
    const keep = await screen.findByRole('heading', { name: 'Latest writings' });
    const cards = keep.closest('section').querySelectorAll('h3');
    expect([...cards].map((h) => h.textContent)).toEqual(['Article 3', 'Article 2']);
    unmount();

    svc.oneError = { response: { status: 404 } };
    render(<MemoryRouter initialEntries={['/blog/gone']}><Routes><Route path="/blog/:slug" element={<BlogDetailPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByText('Article not found')).toBeTruthy();
  });
});
