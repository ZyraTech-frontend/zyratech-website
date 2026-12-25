import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import settings from '../../../store/slices/settingsSlice';
import ui from '../../../store/slices/uiSlice';
import { DEFAULT_SITE } from '../../../utils/siteDetails';
import settingsService from '../../../services/settingsService';
import Footer from '../../../components/Footer';
import SettingsPage from './SettingsPage';

vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../components/admin/settings/PaymentSettingsTab', () => ({ default: () => <p>payment keys</p> }));
vi.mock('../../../services/settingsService', () => ({ default: { getSettings: vi.fn(), getSite: vi.fn(), saveSite: vi.fn(), uploadImage: vi.fn() } }));

let store;
const show = (node, at = '/admin/settings') => render(<Provider store={store}><MemoryRouter initialEntries={[at]}>{node}</MemoryRouter></Provider>);

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  store = configureStore({ reducer: { settings, ui } });
  settingsService.getSettings.mockResolvedValue({ site: DEFAULT_SITE });
  settingsService.getSite.mockResolvedValue({ site: DEFAULT_SITE, original: DEFAULT_SITE });
});

describe('Settings: website details (C-111)', () => {
  it('saves a new phone number, shows it in the preview and refreshes the website copy', async () => {
    settingsService.saveSite.mockImplementation(async (site) => ({ site, original: DEFAULT_SITE }));
    show(<SettingsPage />, '/admin/settings?tab=contact');
    fireEvent.change(await screen.findByLabelText('Phone number'), { target: { value: '+233 20 000 0000' } });
    expect(screen.getByText('+233 20 000 0000')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.queryByText('Not saved yet')).toBeNull());
    expect(settingsService.saveSite.mock.calls[0][0].phone).toBe('+233 20 000 0000');
    expect(settingsService.getSettings).toHaveBeenCalled();
    expect(store.getState().ui.notifications.at(-1).type).toBe('success');
  });

  it('never claims success when the save is refused, and opens the tab with the mistake', async () => {
    settingsService.saveSite.mockRejectedValue({ userMessage: 'Please check the highlighted details', response: { data: { error: { details: { 'footer.0.1': 'Use a page like /about' } } } } });
    show(<SettingsPage />);
    fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'Test Hub' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Use a page like /about')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Footer' }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Not saved yet')).toBeTruthy();
    expect(store.getState().ui.notifications.every((n) => n.type === 'error')).toBe(true);
  });

  it('moves and removes footer links', async () => {
    settingsService.saveSite.mockImplementation(async (site) => ({ site, original: DEFAULT_SITE }));
    show(<SettingsPage />, '/admin/settings?tab=footer');
    fireEvent.click(await screen.findByRole('button', { name: 'Move Our Story down' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove Team' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(settingsService.saveSite).toHaveBeenCalled());
    expect(settingsService.saveSite.mock.calls[0][0].footer[0].links.map((l) => l.label)).toEqual(['Mission & Vision', 'Our Story']);
  });
});

describe('Settings: top menu (C-112)', () => {
  it('hides, renames and reorders, and the preview follows', async () => {
    settingsService.saveSite.mockImplementation(async (site) => ({ site, original: DEFAULT_SITE }));
    show(<SettingsPage />, '/admin/settings?tab=menu');
    fireEvent.click(await screen.findByRole('button', { name: 'Hide Jobs' }));
    const preview = within(screen.getByRole('complementary', { name: 'Preview' }));
    expect(preview.queryByRole('link', { name: 'Jobs' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Move Projects up' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Home' })).getAllByRole('button')[0]);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Start' } });
    expect(preview.getByRole('link', { name: 'Start' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(settingsService.saveSite).toHaveBeenCalled());
    const { menu } = settingsService.saveSite.mock.calls[0][0];
    expect(menu.map((m) => m.label).slice(0, 4)).toEqual(['Start', 'About', 'Projects', 'Services']);
    expect(menu.find((m) => m.label === 'Jobs').hidden).toBe(true);
  });

  it('opens the item that has a mistake', async () => {
    settingsService.saveSite.mockRejectedValue({ response: { data: { error: { details: { 'menu.1.0': 'Give this link a name' } } } } });
    show(<SettingsPage />);
    fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'Test Hub' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Give this link a name')).toBeTruthy();
    expect(screen.getByLabelText('Name of link 1 in About')).toBeTruthy();
  });
});

describe('Footer', () => {
  it('shows the saved details, hides empty social links, and opens other sites in a new tab', async () => {
    settingsService.getSettings.mockResolvedValue({ site: { ...DEFAULT_SITE, phone: '+233 20 111 1111', socials: { ...DEFAULT_SITE.socials, x: '' }, footer: [{ title: 'More', links: [{ label: 'Portal', path: 'https://portal.example.com' }, { label: 'Us', path: '/about' }] }] } });
    show(<Footer />);
    expect((await screen.findByText('+233 20 111 1111')).getAttribute('href')).toBe('tel:+233201111111');
    expect(screen.queryByLabelText('X (Twitter)')).toBeNull();
    expect(screen.getByLabelText('TikTok')).toBeTruthy();
    expect(screen.getByText('Portal').getAttribute('target')).toBe('_blank');
    expect(screen.getByText('Us').getAttribute('href')).toBe('/about');
  });

  it('still shows the usual details when they cannot be loaded', async () => {
    settingsService.getSettings.mockRejectedValue(new Error('offline'));
    show(<Footer />);
    await waitFor(() => expect(store.getState().settings.error).toBe('offline'));
    expect(screen.getByText(DEFAULT_SITE.phone)).toBeTruthy();
  });
});
