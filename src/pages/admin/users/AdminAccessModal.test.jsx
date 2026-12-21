import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import AdminAccessModal from './AdminAccessModal';
import { userService } from '../../../services/userService';

vi.mock('../../../services/userService', () => ({ userService: { updatePermissions: vi.fn() } }));

const store = configureStore({ reducer: { ui: (s = {}) => s } });
const admin = { id: 'u1', name: 'Ama Mensah', department: 'Media', permissions: ['blog_articles', 'faq'] };

const setup = () => {
  const onClose = vi.fn();
  const onSaved = vi.fn();
  render(<Provider store={store}><AdminAccessModal admin={admin} onClose={onClose} onSaved={onSaved} /></Provider>);
  return { onClose, onSaved };
};

describe('AdminAccessModal (D-023 phase 4)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('flags old keys the server does not use and previews the sections', () => {
    setup();
    expect(screen.getByText(/old keys the server does not use/i)).toBeTruthy();
    // the preview line lists the sections this admin will see (blog is on; the unknown key 'faq' opens nothing)
    expect(screen.getByText(/After saving, this admin can open/i).nextSibling.textContent).toBe('Blog articles');
  });

  it('asks for a reason before saving', async () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: /Gallery/ }));
    fireEvent.click(screen.getByRole('button', { name: /Save access/ }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(userService.updatePermissions).not.toHaveBeenCalled();
  });

  it('saves the new keys with the reason', async () => {
    userService.updatePermissions.mockResolvedValue({});
    const { onSaved, onClose } = setup();
    fireEvent.click(screen.getByRole('button', { name: /Gallery/ }));
    fireEvent.change(screen.getByLabelText(/Reason for the change/), { target: { value: 'Joined the media team' } });
    fireEvent.click(screen.getByRole('button', { name: /Save access/ }));
    await waitFor(() => expect(userService.updatePermissions).toHaveBeenCalledWith('u1', ['blog_articles', 'gallery'], 'Joined the media team'));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(onClose).toHaveBeenCalled();
  });

  it('a preset replaces the switches and saves those keys', async () => {
    userService.updatePermissions.mockResolvedValue({});
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Training' }));
    expect(screen.getByText(/After saving, this admin can open/i).nextSibling.textContent).toBe('Training courses, Course applications');
    fireEvent.change(screen.getByLabelText(/Reason for the change/), { target: { value: 'Moved to Training' } });
    fireEvent.click(screen.getByRole('button', { name: /Save access/ }));
    await waitFor(() => expect(userService.updatePermissions).toHaveBeenCalledWith('u1', ['training_courses', 'enrollments'], 'Moved to Training'));
  });
});
