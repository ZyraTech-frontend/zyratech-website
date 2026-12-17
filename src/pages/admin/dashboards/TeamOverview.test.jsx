import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TeamOverview from './TeamOverview';

const lists = {
  articles: [{ id: 'a1', title: 'Five skills every intern needs', status: 'draft', coverImageUrl: 'https://cdn.test/a1.jpg', createdAt: '2026-12-01' }],
  albums: [{ id: 'g1', title: 'Graduation 2026', status: 'published', coverImageUrl: 'https://cdn.test/g1.jpg', createdAt: '2026-12-02' }],
  activeJobs: [{ id: 'j1', title: 'Frontend Developer Intern' }],
  jobApplications: [{ id: 'x', jobId: 'j1', job: { title: 'Frontend Developer Intern' }, createdAt: '2026-12-03' }],
  inquiries: [{ id: 'm1', fullName: 'Kofi Test', subject: 'Question about training', createdAt: '2026-12-04' }],
};
const renderAs = (keys, team) => render(
  <MemoryRouter><TeamOverview stats={{ activeJobs: 1, unreadInquiries: 1 }} lists={lists} can={(k) => keys.includes(k)} team={team} /></MemoryRouter>,
);

describe('TeamOverview', () => {
  it('Media sees its own pictures, articles and gallery', () => {
    renderAs(['content', 'blog_articles', 'gallery'], 'Media team');
    expect(screen.getByText('Media team')).toBeTruthy();
    expect(screen.getByText('Recent articles')).toBeTruthy();
    expect(screen.getAllByText('Graduation 2026').length).toBeGreaterThan(0);
    expect(document.querySelector('img[src="https://cdn.test/g1.jpg"]')).toBeTruthy();
    expect(screen.queryByText('Open jobs')).toBeNull();
  });

  it('CAO sees jobs, applicants and the inbox, with no pictures needed', () => {
    renderAs(['jobs', 'job_applications', 'partnerships', 'messages'], 'CAO team');
    expect(screen.getAllByText('Open jobs').length).toBeGreaterThan(0);
    expect(screen.getByText('1 applicants')).toBeTruthy();
    expect(screen.getByText('Newest messages')).toBeTruthy();
    expect(screen.getByText('Kofi Test')).toBeTruthy();
    expect(screen.queryByText('Recent articles')).toBeNull();
  });
});
