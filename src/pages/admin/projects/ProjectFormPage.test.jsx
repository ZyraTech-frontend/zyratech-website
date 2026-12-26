import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-redux', () => ({ useDispatch: () => () => {} }));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: 'admin', userPermissions: ['projects'] }) }));
const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }));
vi.mock('../../../services/api', () => ({ default: api }));

import ProjectFormPage from './ProjectFormPage';

const open = (path) => render(<MemoryRouter initialEntries={[path]}><Routes>
  <Route path="/admin/projects/new" element={<ProjectFormPage />} />
  <Route path="/admin/projects/edit/:id" element={<ProjectFormPage />} />
</Routes></MemoryRouter>);
const saved = { id: 'cm1', title: 'Farm Test', slug: 'farm-test', category: 'IoT', description: 'Sensors', status: 'draft', image: 'https://files.example.com/a.webp', projectLink: null, technologies: ['React'], teamSize: 3, startDate: '2026-01-05T00:00:00.000Z', progress: 40, featured: true };

describe('Project form (C-130)', () => {
  beforeEach(() => { Object.values(api).forEach((f) => f.mockReset()); });

  it('opens a saved draft with its details and keeps its address when the title changes', async () => {
    api.get.mockResolvedValue({ data: { data: saved } });
    api.put.mockResolvedValue({ data: { data: saved } });
    open('/admin/projects/edit/cm1');
    fireEvent.change(await screen.findByDisplayValue('Farm Test'), { target: { name: 'title', value: 'Farm Test Two' } });
    expect(api.get).toHaveBeenCalledWith('/admin/projects/cm1');
    fireEvent.click(screen.getByRole('button', { name: /Update Project/ }));
    await waitFor(() => expect(api.put).toHaveBeenCalled());
    expect(api.put.mock.calls[0]).toEqual(['/admin/projects/cm1', expect.objectContaining({ title: 'Farm Test Two', slug: 'farm-test', category: 'IoT', teamSize: 3, progress: 40, featured: true, startDate: '2026-01-05', image: saved.image })]);
  });

  it('shows an error, not an empty form, when the project cannot be loaded', async () => {
    api.get.mockRejectedValue(Object.assign(new Error('x'), { response: { status: 500 } }));
    open('/admin/projects/edit/cm1');
    expect(await screen.findByRole('button', { name: /Try again/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Update Project/ })).toBeNull();
  });

  it('uploads the picture with the projects permission only', async () => {
    api.post.mockResolvedValue({ data: { data: { url: 'https://files.example.com/b.webp' } } });
    const { container } = open('/admin/projects/new');
    fireEvent.change(container.querySelector('input[type=file]'), { target: { files: [new File(['x'], 'b.png', { type: 'image/png' })] } });
    expect(await screen.findByDisplayValue('https://files.example.com/b.webp')).toBeTruthy();
    expect(api.post.mock.calls.map((c) => c[0])).toEqual(['/admin/projects/upload']);
  });
});
