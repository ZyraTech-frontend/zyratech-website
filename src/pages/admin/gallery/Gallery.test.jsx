import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const t = vi.hoisted(() => ({ calls: [], failUpload: false }));
vi.mock('react-redux', () => ({ useDispatch: () => (a) => { if (String(a?.type).includes('openConfirmDialog')) a.payload.onConfirm(); }, useSelector: () => null }));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../components/admin/common/ActivityPanel', () => ({ default: () => null }));
const photos = [{ id: 'p1', url: 'one.jpg', type: 'image' }, { id: 'p2', url: 'two.jpg', type: 'image' }];
vi.mock('../../../services/galleryService', () => {
  const log = (name, answer) => (...a) => { t.calls.push([name, ...a]); return Promise.resolve(answer); };
  return { default: {
    getAlbum: () => Promise.resolve({ id: 'a1', title: 'Open day', status: 'draft', category: 'events', coverImageUrl: 'one.jpg', media: [{ id: 'p1', url: 'one.jpg', type: 'image' }, { id: 'p2', url: 'two.jpg', type: 'image' }] }),
    changeAlbum: (id, f) => { t.calls.push(['changeAlbum', id, f]); return Promise.resolve({ status: f.status || 'draft', coverImageUrl: f.coverMediaId === 'p2' ? 'two.jpg' : 'one.jpg' }); },
    reorderPhotos: log('reorderPhotos'),
    createAlbum: log('createAlbum', { id: 'a1' }),
    deleteImage: log('deleteImage'),
    uploadImageToAlbum: (id, file) => { t.calls.push(['upload', file.name]); return t.failUpload ? Promise.reject(new Error('x')) : Promise.resolve({}); },
  } };
});

import AlbumFormPage from './AlbumFormPage';
import { coverOf, fileProblem, moved } from '../../../utils/galleryView';

const show = (path) => render(
  <MemoryRouter initialEntries={[path]}><Routes><Route path="/admin/gallery/new" element={<AlbumFormPage />} /><Route path="/admin/gallery/:id" element={<AlbumFormPage />} /></Routes></MemoryRouter>,
);
const act = async (photo, item) => { fireEvent.click(await screen.findByRole('button', { name: `Actions for photo ${photo}` })); fireEvent.click(screen.getByRole('menuitem', { name: item })); };
const did = (name) => t.calls.filter((c) => c[0] === name);

describe('Album page (C-144)', () => {
  beforeEach(() => Object.assign(t, { calls: [], failUpload: false }));

  it('creates an album, then opens it to add photos', async () => {
    show('/admin/gallery/new');
    fireEvent.click(screen.getByRole('button', { name: 'Create and add photos' }));
    expect(screen.getByText('Give the album a name')).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Album name'), { target: { value: 'Open day' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create and add photos' }));
    expect(await screen.findByRole('button', { name: 'Choose photos' })).toBeTruthy();
    expect(did('createAlbum')[0][1]).toEqual({ title: 'Open day', category: 'events', description: '' });
  });

  it('changes the cover and the order, and picks a new cover when the cover is deleted', async () => {
    show('/admin/gallery/a1');
    await act(2, 'Use as cover');
    await waitFor(() => expect(did('changeAlbum')[0][2]).toEqual({ coverMediaId: 'p2' }));
    await act(2, 'Move earlier');
    expect(did('reorderPhotos')[0][2]).toEqual(['p2', 'p1']);
    await act(1, 'Delete');
    await waitFor(() => expect(did('changeAlbum')[1][2]).toEqual({ coverMediaId: 'p1' }));
  });

  it('says which photos were not added, and tries the failed ones again', async () => {
    t.failUpload = true;
    show('/admin/gallery/a1');
    const input = await screen.findByLabelText('Choose photos', { selector: 'input' });
    fireEvent.change(input, { target: { files: [new File(['x'], 'good.png', { type: 'image/png' }), new File(['x'], 'notes.pdf', { type: 'application/pdf' })] } });
    expect(await screen.findByText('2 photos not added')).toBeTruthy();
    expect(did('upload')).toEqual([['upload', 'good.png']]);
    t.failUpload = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try it again' }));
    await waitFor(() => expect(did('upload')).toHaveLength(2));
  });

  it('small rules', () => {
    expect(moved(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(coverOf({ media: photos })).toBe('one.jpg');
    expect(fileProblem({ type: 'image/png', size: 11 * 1024 * 1024 })).toMatch(/10 MB/);
  });
});
