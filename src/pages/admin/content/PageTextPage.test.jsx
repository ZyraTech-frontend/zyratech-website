import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import settings from '../../../store/slices/settingsSlice';
import ui from '../../../store/slices/uiSlice';
import contentService from '../../../services/contentService';
import { PAGES } from '../../../components/admin/content/pageWords';
import { changedOnly, missingText, pageText } from '../../../content/pageText/text';
import { setPages } from '../../../content/pageText/store';
import training from '../../../content/pageText/training';
import projects from '../../../content/pageText/projects';
import TrainingTestimonial from '../../../components/pages/training/TrainingTestimonial';
import PricingSection from '../../../components/pages/projects/PricingSection';
import JobsHero from '../../../components/pages/jobs/JobsHero';
import NewProjectsHero from '../../../components/pages/projects/NewProjectsHero';
import projectsService from '../../../services/projectsService';
import MapSection from '../../../components/pages/contact/MapSection';
import useSEO from '../../../hooks/useSEO';
import PageTextPage from './PageTextPage';

vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../services/contentService', () => ({ default: { getPageTexts: vi.fn(), getAdminPageTexts: vi.fn(), savePageText: vi.fn(), uploadImage: vi.fn() } }));

let store;
const show = (node, at = '/') => render(<Provider store={store}><MemoryRouter initialEntries={[at]}>{node}</MemoryRouter></Provider>);

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  setPages({});
  globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} };
  store = configureStore({ reducer: { settings, ui } });
  contentService.getPageTexts.mockResolvedValue({});
  contentService.getAdminPageTexts.mockResolvedValue({});
  contentService.savePageText.mockImplementation(async (_page, text) => text);
});

describe('Page text (C-114)', () => {
  it('describes every page completely: each section has a preview and passes its own rules', () => {
    for (const { def, views } of PAGES) {
      Object.keys(views || {}).forEach((name) => expect(def.sections[name], `${def.page}.${name}`).toBeTruthy());
      expect(missingText(def, pageText(def)), def.page).toEqual({});
      expect(changedOnly(def, pageText(def))).toEqual({});
    }
  });

  it('stores only what changed, and shows it on the website at once', async () => {
    show(<><PageTextPage team="training" /><TrainingTestimonial /></>, '/?page=training&section=story');
    fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'Yaw Test' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Save' })[0]);
    await waitFor(() => expect(screen.queryByText('Not saved yet')).toBeNull());
    expect(contentService.savePageText).toHaveBeenCalledWith('training', { story: { name: 'Yaw Test' } });
    expect(screen.getAllByText('Yaw Test')).toHaveLength(2); // the preview and the website section
  });

  it('each team has its own pages, everything else belongs to Media (C-128, C-130)', async () => {
    const choices = () => within(screen.getByLabelText('Page')).getAllByRole('option').map((o) => o.value);
    const training = show(<PageTextPage team="training" />, '/?page=home');
    expect(await screen.findByRole('heading', { name: 'Training page text' })).toBeTruthy();
    await screen.findByLabelText('Page');
    expect(choices()).toEqual(['training', 'programs']);
    training.unmount();
    for (const [team, title] of [['jobs', 'Jobs page text'], ['projects', 'Projects page text']]) {
      const one = show(<PageTextPage team={team} />, '/?page=home');
      expect(await screen.findByRole('heading', { name: title })).toBeTruthy();
      expect(await screen.findByRole('button', { name: /Hide this section|Fill in the original/ })).toBeTruthy();
      expect(screen.queryByLabelText('Page')).toBeNull(); // one page: nothing to pick
      one.unmount();
    }
    show(<PageTextPage />, '/?page=training');
    await screen.findByLabelText('Page');
    expect(choices()).toHaveLength(PAGES.length - 4);
    ['training', 'programs', 'jobs', 'projects'].forEach((p) => expect(choices()).not.toContain(p));
  });

  it('does not send empty words, and opens the section that has them', async () => {
    show(<PageTextPage />, '/?page=contact&section=faq');
    fireEvent.click(await screen.findByRole('button', { name: 'Add a question' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Map' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Save' })[0]);
    expect(await screen.findAllByText("This can't be empty")).toHaveLength(2);
    expect(contentService.savePageText).not.toHaveBeenCalled();
  });

  it('keeps the three packages in place, because the payment page depends on them', async () => {
    show(<PageTextPage team="projects" />, '/?page=projects&section=pricing');
    await screen.findAllByLabelText('Name');
    expect(screen.queryByRole('button', { name: /Remove Student Projects|Move Student Projects/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Add a package' })).toBeNull();
    expect(pageText(projects, { pricing: { items: [{ name: 'Only one' }] } }).pricing.items).toHaveLength(3);
  });
});

describe('Google titles (C-115)', () => {
  it('are picked from a dropdown, because there are many', async () => {
    show(<PageTextPage />, '/?page=search');
    fireEvent.change(await screen.findByRole('combobox', { name: /Section of the page/ }), { target: { value: 'jobs' } });
    expect(screen.getByRole('textbox', { name: 'Title' }).value).toBe('Career Opportunities');
    expect(screen.getByText('zyratechhub.com/jobs')).toBeTruthy();
  });

  const Page = (props) => { useSEO(props); return null; };
  it('come from Page text for listed pages, and stay with the page when it names itself', () => {
    show(<Page url="/jobs" />);
    expect(document.title).toBe('Career Opportunities | Zyra Tech Hub');
    act(() => setPages({ search: { jobs: { title: 'Work with us in Ghana' } } }));
    expect(document.title).toBe('Work with us in Ghana | Zyra Tech Hub');
    expect(document.querySelector('meta[name="description"]').content).toContain('Join the Zyra Tech Hub team');
    show(<Page url="/training" title="Course Application" description="Apply" />);
    expect(document.title).toBe('Course Application | Zyra Tech Hub');
  });
});

describe('Schedule Visit', () => {
  it('goes to the contact form', () => {
    const scroll = vi.fn();
    show(<><form id="contact-form"><input id="fullName" aria-label="Full name" /></form><MapSection /></>);
    document.getElementById('contact-form').scrollIntoView = scroll;
    fireEvent.click(screen.getByRole('button', { name: 'Schedule Visit' }));
    expect(scroll).toHaveBeenCalled();
    expect(document.activeElement.id).toBe('fullName');
  });
});

describe('Jobs banner buttons (C-116)', () => {
  it('go to the job list on the same page and to the About page', () => {
    show(<JobsHero />);
    expect(screen.getByText('Explore Roles').closest('a').getAttribute('href')).toBe('#explore-roles');
    expect(screen.getByText('Our Culture').closest('a').getAttribute('href')).toBe('/about');
  });
});

describe('Projects delivered', () => {
  it('shows the real count, and nothing at all when there is none', async () => {
    const count = vi.spyOn(projectsService, 'getAllProjects').mockResolvedValue({ pagination: { total: 0 } });
    const { unmount } = show(<NewProjectsHero />);
    await act(async () => {});
    expect(screen.queryByText('Projects Delivered')).toBeNull();
    unmount();
    count.mockResolvedValue({ pagination: { total: 3 } });
    show(<NewProjectsHero />);
    expect(await screen.findByText('Projects Delivered')).toBeTruthy();
    expect(await screen.findByText('3+')).toBeTruthy();
    count.mockRestore();
  });
});

describe('Public sections', () => {
  it('hide when an admin hid them, and fall back to the original words', () => {
    show(<><TrainingTestimonial /><PricingSection /></>);
    expect(screen.getByText(training.sections.story.fields.title.value)).toBeTruthy();
    act(() => setPages({ training: { story: { hidden: true } }, projects: { pricing: { title: '', note: 'New note' } } }));
    expect(screen.queryByText(training.sections.story.fields.title.value)).toBeNull();
    expect(screen.getByText('Transparent Pricing')).toBeTruthy();
    expect(screen.getByText('New note')).toBeTruthy();
  });
});
