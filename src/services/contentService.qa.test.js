import { describe, it, expect, vi, beforeEach } from 'vitest';

const get = vi.fn();
const put = vi.fn();
vi.mock('./api', () => ({ default: { get: (...a) => get(...a), put: (...a) => put(...a), post: vi.fn(), delete: vi.fn() } }));

import contentService from './contentService';

beforeEach(() => vi.clearAllMocks());

describe('QA page content (Q-002)', () => {
  it('loads the saved page for the admin', async () => {
    get.mockResolvedValue({ data: { data: { section: 'qa', content: { hero: { title: 'QA' }, faq: [] } } } });
    const c = await contentService.getQA();
    expect(get).toHaveBeenCalledWith('/admin/content/pages/qa');
    expect(c.hero.title).toBe('QA');
  });

  it('returns an empty page when nothing is saved yet', async () => {
    get.mockResolvedValue({ data: { data: { section: 'qa', content: {} } } });
    expect(await contentService.getQA()).toEqual({});
    get.mockResolvedValue({ data: { data: { section: 'qa', content: 'not json' } } });
    expect(await contentService.getPublicQA()).toEqual({});
  });

  it('saves the whole page in one request', async () => {
    const page = { hero: { title: 'QA' }, intro: {}, tools: [], features: [], faq: [] };
    put.mockResolvedValue({ data: { data: { content: page } } });
    await contentService.saveQA(page);
    expect(put).toHaveBeenCalledWith('/admin/content/pages', { section: 'qa', content: page });
  });

  it('public page reads the same saved page', async () => {
    get.mockResolvedValue({ data: { data: { content: { hero: { title: 'QA' } } } } });
    const c = await contentService.getPublicQA();
    expect(get).toHaveBeenCalledWith('/content/pages/qa');
    expect(c.hero.title).toBe('QA');
  });
});
