import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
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
      if (views) expect(Object.keys(views)).toEqual(Object.keys(def.sections));
      expect(missingText(def, pageText(def)), def.page).toEqual({});
      expect(changedOnly(def, pageText(def))).toEqual({});
    }
  });

  it('stores only what changed, and shows it on the website at once', async () => {
    show(<><PageTextPage /><TrainingTestimonial /></>, '/?page=training&section=story');
    fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'Yaw Test' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Save' })[0]);
    await waitFor(() => expect(screen.queryByText('Not saved yet')).toBeNull());
    expect(contentService.savePageText).toHaveBeenCalledWith('training', { story: { name: 'Yaw Test' } });
    expect(screen.getAllByText('Yaw Test')).toHaveLength(2); // the preview and the website section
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
    show(<PageTextPage />, '/?page=projects&section=pricing');
    await screen.findAllByLabelText('Name');
    expect(screen.queryByRole('button', { name: /Remove Student Projects|Move Student Projects/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Add a package' })).toBeNull();
    expect(pageText(projects, { pricing: { items: [{ name: 'Only one' }] } }).pricing.items).toHaveLength(3);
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
