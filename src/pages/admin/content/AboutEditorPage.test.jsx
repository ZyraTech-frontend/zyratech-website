import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import ui from '../../../store/slices/uiSlice';
import { DEFAULT_ABOUT, mergeAbout } from '../../../utils/aboutPage';
import contentService from '../../../services/contentService';
import AboutPage from '../../public/about';
import AboutEditorPage from './AboutEditorPage';

vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../components/pages/home/NewsletterHero', () => ({ default: () => null }));
vi.mock('../../../components/common/HrContactSection.jsx', () => ({ default: () => null }));
vi.mock('../../../services/contentService', () => ({ default: { getAbout: vi.fn(), getAdminAbout: vi.fn(), saveAbout: vi.fn(), uploadImage: vi.fn() } }));

let store;
const show = (node) => render(<Provider store={store}><MemoryRouter>{node}</MemoryRouter></Provider>);
const tab = (name) => fireEvent.click(screen.getByRole('tab', { name }));
const saved = () => contentService.saveAbout.mock.calls[0][0];

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} };
  store = configureStore({ reducer: { ui } });
  contentService.getAbout.mockResolvedValue(DEFAULT_ABOUT);
  contentService.getAdminAbout.mockResolvedValue({ about: DEFAULT_ABOUT, original: DEFAULT_ABOUT });
  contentService.saveAbout.mockImplementation(async (about) => ({ about, original: DEFAULT_ABOUT }));
});

describe('About page editor (C-113)', () => {
  it('edits text with a live preview, adds a year, hides a section and saves everything once', async () => {
    show(<AboutEditorPage />);
    fireEvent.change(await screen.findByLabelText('Heading, first line'), { target: { value: 'Test heading' } });
    expect(within(screen.getByRole('complementary', { name: 'Preview' })).getByText(/Test heading/)).toBeTruthy();
    tab('Story');
    fireEvent.click(screen.getByRole('button', { name: 'Hide this section' }));
    tab('Timeline');
    fireEvent.click(screen.getByRole('button', { name: 'Add a year' }));
    fireEvent.change(screen.getAllByLabelText('Year').at(-1), { target: { value: '2027' } });
    fireEvent.click(screen.getByRole('button', { name: 'Move Inception down' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Save' })[0]);
    await waitFor(() => expect(screen.queryByText('Not saved yet')).toBeNull());
    expect(saved().hero.title).toBe('Test heading');
    expect(saved().story.hidden).toBe(true);
    expect(saved().timeline.items.map((i) => i.year)).toEqual(['2025', '2024', '2026', '2027']);
    expect(saved().mission).toEqual(DEFAULT_ABOUT.mission);
  });

  it('opens the section with the mistake and does not claim success', async () => {
    contentService.saveAbout.mockRejectedValue({ response: { data: { error: { details: { 'timeline.1.title': "This can't be empty" } } } } });
    show(<AboutEditorPage />);
    fireEvent.change(await screen.findByLabelText('Text'), { target: { value: 'x' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Save' })[0]);
    expect(await screen.findByText("This can't be empty")).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Timeline' }).getAttribute('aria-selected')).toBe('true');
    expect(store.getState().ui.notifications.every((n) => n.type === 'error')).toBe(true);
  });
});

describe('Public About page', () => {
  it('shows the saved text and leaves out hidden sections', async () => {
    contentService.getAbout.mockResolvedValue({ ...DEFAULT_ABOUT, mission: { hidden: false, title: 'New mission', text: 'New words' }, story: { ...DEFAULT_ABOUT.story, hidden: true } });
    show(<AboutPage />);
    expect(await screen.findByText('New mission')).toBeTruthy();
    expect(screen.queryByText('Theresa')).toBeNull();
    expect(screen.getByText('Inception')).toBeTruthy();
  });

  it('shows the usual page when the saved one cannot be loaded or is missing parts', async () => {
    contentService.getAbout.mockRejectedValue(new Error('offline'));
    show(<AboutPage />);
    expect(screen.getByText('Our Mission')).toBeTruthy();
    expect(mergeAbout({ timeline: { items: [] } }).timeline.items).toHaveLength(3);
  });
});
