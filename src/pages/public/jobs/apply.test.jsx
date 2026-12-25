import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

// The page crashed on first render ("Cannot read properties of null (reading 'title')") because the form
// was built while the job was still loading. These tests load the real page with a slow job request.
let resolveJob;
vi.mock('../../../services/jobsService', () => ({
  default: { getJob: vi.fn(() => new Promise((r) => { resolveJob = r; })) },
}));
vi.mock('../../../components/Navbar', () => ({ default: () => <nav /> }));
vi.mock('../../../components/pages/jobs/JobApplicationForm', () => ({ default: ({ job }) => <div>form for {job.title}</div> }));
vi.mock('../../../hooks/useSiteDetails', () => ({ default: () => ({ email: 'info@example.com' }) }));
vi.mock('../../../hooks/useSEO', () => ({ default: () => {} }));

import JobApplicationPage from './apply';

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/jobs/j1/apply']}>
      <Routes>
        <Route path="/jobs/:id/apply" element={<JobApplicationPage />} />
        <Route path="/jobs/:id" element={<div>job page</div>} />
      </Routes>
    </MemoryRouter>
  );

describe('Job application page', () => {
  it('does not crash while the job is loading, then shows the form', async () => {
    renderPage();
    expect(screen.queryByText(/form for/)).toBeNull();
    resolveJob({ id: 'j1', title: 'Frontend Developer Intern' });
    expect(await screen.findByText('form for Frontend Developer Intern')).toBeTruthy();
    expect(screen.getByText(/Apply for Frontend Developer Intern/)).toBeTruthy();
  });

  it('sends late visitors back to the job page (C-106)', async () => {
    renderPage();
    resolveJob({ id: 'j1', title: 'Frontend Developer Intern', applicationDeadline: '2026-12-01', isExpired: true });
    expect(await screen.findByText('job page')).toBeTruthy();
    expect(screen.queryByText(/form for/)).toBeNull();
  });
});
