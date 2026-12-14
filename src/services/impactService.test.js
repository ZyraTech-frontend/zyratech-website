import { describe, it, expect, vi, beforeEach } from 'vitest';

const get = vi.fn();
const post = vi.fn();
const put = vi.fn();
const del = vi.fn();
vi.mock('./api', () => ({ default: { get: (...a) => get(...a), post: (...a) => post(...a), put: (...a) => put(...a), delete: (...a) => del(...a) } }));

import impactService from './impactService';

beforeEach(() => vi.clearAllMocks());

describe('impactService (Q-001)', () => {
  it('reads public figures and published stories from /impact', async () => {
    get.mockResolvedValue({ data: { data: { metrics: [{ id: 'm1', label: 'Students trained', value: '500' }], stories: [{ id: 's1', title: 'T' }] } } });
    const r = await impactService.getPublicImpact();
    expect(get).toHaveBeenCalledWith('/impact');
    expect(r.metrics).toHaveLength(1);
    expect(r.stories[0].id).toBe('s1');
  });

  it('copes with an empty public reply', async () => {
    get.mockResolvedValue({ data: { data: null } });
    expect(await impactService.getPublicImpact()).toEqual({ metrics: [], stories: [] });
  });

  it('reads the paginated admin story list', async () => {
    get.mockResolvedValue({ data: { data: { data: [{ id: 's1' }, { id: 's2' }], pagination: {} } } });
    const list = await impactService.listStories();
    expect(get).toHaveBeenCalledWith('/admin/impact/stories', { params: { limit: 100 } });
    expect(list.map((s) => s.id)).toEqual(['s1', 's2']);
  });

  it('sends the new figure order as orderedIds', async () => {
    put.mockResolvedValue({ data: { data: {} } });
    await impactService.reorderMetrics(['b', 'a']);
    expect(put).toHaveBeenCalledWith('/admin/impact/metrics/reorder', { orderedIds: ['b', 'a'] });
  });

  it('uploads a photo and returns its address', async () => {
    post.mockResolvedValue({ data: { data: { url: 'https://example.com/p.png' } } });
    const url = await impactService.uploadImage(new File(['x'], 'p.png', { type: 'image/png' }));
    expect(post.mock.calls[0][0]).toBe('/admin/impact/upload');
    expect(post.mock.calls[0][1]).toBeInstanceOf(FormData);
    expect(url).toBe('https://example.com/p.png');
  });
});
