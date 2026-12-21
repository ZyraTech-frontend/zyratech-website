import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const unsubscribe = vi.fn(() => Promise.resolve({ success: true }));
vi.mock('../../../services/newsletterService', () => ({ default: { unsubscribe: (...a) => unsubscribe(...a) } }));
vi.mock('../../../hooks/useSEO', () => ({ default: () => {} }));

import NewsletterUnsubscribe from './Unsubscribe';

const open = (url) => render(<MemoryRouter initialEntries={[url]}><NewsletterUnsubscribe /></MemoryRouter>);

describe('Newsletter unsubscribe page (C-050)', () => {
  beforeEach(() => unsubscribe.mockClear());

  it('does nothing until the person clicks Unsubscribe, then sends the signed link', async () => {
    open('/newsletter/unsubscribe?email=yaw.test%40example.com&token=abc123');
    expect(unsubscribe).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Unsubscribe' }));
    expect(unsubscribe).toHaveBeenCalledWith('yaw.test@example.com', 'abc123');
    expect(await screen.findByText('You are unsubscribed')).toBeTruthy();
  });

  it('explains an incomplete link', () => {
    open('/newsletter/unsubscribe?email=yaw.test%40example.com');
    expect(screen.getByText(/link is incomplete/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Unsubscribe' })).toBeNull();
  });

  it('shows the error with Try again when the link is refused', async () => {
    unsubscribe.mockRejectedValueOnce(Object.assign(new Error('bad'), { response: { status: 400, data: { error: { code: 'INVALID_LINK', message: 'This unsubscribe link is not valid.' } } } }));
    open('/newsletter/unsubscribe?email=yaw.test%40example.com&token=forged');
    fireEvent.click(screen.getByRole('button', { name: 'Unsubscribe' }));
    expect(await screen.findByRole('button', { name: /try again/i })).toBeTruthy();
  });
});
