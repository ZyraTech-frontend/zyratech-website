import { describe, it, expect } from 'vitest';
import { paragraphs, pickFeatured, relatedTo, blogCategories, articleStats, publishText, withFeatured, matchesSearch, visibleTags } from './blogView';

const a = (id, extra = {}) => ({ id, slug: `s${id}`, title: `Title ${id}`, excerpt: '', category: 'Tech Training', tags: [], status: 'published', featured: false, ...extra });

describe('blogView', () => {
  it('splits plain text into paragraphs on blank lines', () => {
    expect(paragraphs('One\r\n\r\nTwo\nstill two\n\n\n  Three  ')).toEqual(['One', 'Two\nstill two', 'Three']);
    expect(paragraphs('')).toEqual([]);
  });

  it('features the newest featured article, else the newest', () => {
    const list = [a(1, { publishedAt: '2026-10-01' }), a(2, { publishedAt: '2026-11-01' }), a(3, { publishedAt: '2026-09-01', featured: true })];
    expect(pickFeatured(list).id).toBe(3);
    expect(pickFeatured(list.map((x) => ({ ...x, featured: false }))).id).toBe(2);
    expect(pickFeatured([])).toBeNull();
  });

  it('related: same category first, never itself', () => {
    const cur = a(1);
    const list = [cur, a(2, { category: 'Projects', publishedAt: '2026-12-01' }), a(3, { publishedAt: '2026-01-01' })];
    expect(relatedTo(cur, list).map((x) => x.id)).toEqual([3, 2]);
  });

  it('counts across the whole list', () => {
    const list = [a(1, { featured: true }), a(2, { status: 'draft', category: 'Projects' }), a(3, { status: 'archived' })];
    expect(articleStats(list)).toEqual({ total: 3, published: 1, drafts: 1, archived: 1, featured: 1, categories: 2 });
    expect(blogCategories(list)[0]).toEqual({ name: 'Tech Training', count: 2 });
  });

  it('describes publish state and toggles the featured tag', () => {
    expect(publishText(a(1, { publishedAt: '2026-11-01T10:00:00Z' }))).toBe('Published 1 Nov 2026');
    expect(publishText(a(1, { status: 'draft', createdAt: '2026-12-03T10:00:00Z' }))).toBe('Draft, created 3 Dec 2026');
    expect(withFeatured(['Tech Training'], true)).toEqual(['Tech Training', 'featured']);
    expect(withFeatured(['Tech Training', 'Featured'], false)).toEqual(['Tech Training']);
    expect(visibleTags({ tags: ['featured', 'Web'] })).toEqual(['Web']);
  });

  it('searches title, category and tags', () => {
    expect(matchesSearch(a(1, { tags: ['react'] }), 'REACT')).toBe(true);
    expect(matchesSearch(a(1), 'training')).toBe(true);
    expect(matchesSearch(a(1), 'nothing')).toBe(false);
  });
});

import { articleBlocks, outline } from './blogView';

describe('articleBlocks', () => {
  it('reads headings, lists, quotes and paragraphs from plain text', () => {
    const b = articleBlocks('Intro text.\n\n## Why it matters\n\n- One\n- Two\n\n> Build it right.\n\n## Why it matters\n\n1. First\n2. Second\n\n### Small');
    expect(b.map((x) => x.type)).toEqual(['paragraph', 'heading', 'list', 'quote', 'heading', 'list', 'heading']);
    expect(b[1]).toEqual({ type: 'heading', level: 2, text: 'Why it matters', id: 'why-it-matters' });
    expect(b[4].id).toBe('why-it-matters-2');
    expect(b[2]).toEqual({ type: 'list', ordered: false, items: ['One', 'Two'] });
    expect(b[5].ordered).toBe(true);
    expect(b[3].text).toBe('Build it right.');
    expect(b[6].level).toBe(3);
    expect(outline(b).map((o) => o.id)).toEqual(['why-it-matters', 'why-it-matters-2']);
  });
  it('a paragraph that only starts with # inside text stays a paragraph', () => {
    expect(articleBlocks('## Title\nmore text')[0].type).toBe('paragraph');
  });
});
