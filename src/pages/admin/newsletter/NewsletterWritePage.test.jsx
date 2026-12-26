import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const t = vi.hoisted(() => ({ sends: [], tests: [], confirm: true, fail: null }));
vi.mock('react-redux', () => ({ useDispatch: () => (a) => { if (String(a?.type).includes('openConfirmDialog') && t.confirm) a.payload.onConfirm(); } }));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('../../../services/newsletterService', () => ({ default: {
  countSubscribed: () => Promise.resolve(101),
  getLayout: () => Promise.resolve({ html: '<h1>%S%</h1><div>%B%</div><footer>Zyra footer</footer>', subjectMarker: '%S%', bodyMarker: '%B%' }),
  sendTest: (...a) => { t.tests.push(a); return Promise.resolve({ to: 'ama.test@example.com' }); },
  sendNewsletter: (...a) => { t.sends.push(a); return t.fail ? Promise.reject(t.fail) : Promise.resolve({ totalRecipients: 101 }); },
} }));
vi.mock('../../../services/emailService', () => ({ getAllEmailTemplates: () => Promise.resolve([{ id: 'm1', description: 'Our own', subject: 'Own subject', textBody: 'Own words', isActive: true }]) }));

import NewsletterWritePage from './NewsletterWritePage';

const show = (state) => render(
  <MemoryRouter initialEntries={[{ pathname: '/admin/newsletter/write', state }]}>
    <Routes><Route path="/admin/newsletter/write" element={<NewsletterWritePage />} /><Route path="/admin/newsletter" element={<p>Subscribers page</p>} /></Routes>
  </MemoryRouter>,
);
const subject = () => screen.getByLabelText('Subject line');
const message = () => screen.getByLabelText('Message');
const type = (el, value) => fireEvent.change(el, { target: { value } });

describe('Write a newsletter page (C-146)', () => {
  beforeEach(() => { Object.assign(t, { sends: [], tests: [], confirm: true, fail: null }); localStorage.clear(); });

  it('shows ready-made and team templates, and will not send while a part is not filled in', async () => {
    show();
    await screen.findByRole('button', { name: /Our own/ });
    fireEvent.click(screen.getByRole('button', { name: /New course/ }));
    expect(subject().value).toBe('New course: [Add course name]');
    fireEvent.click(screen.getByRole('button', { name: 'Check and send' }));
    expect(screen.getByText('Fill in [Add course name]')).toBeTruthy();
    expect(screen.getByText(/Fill in or remove: .*\[Add deadline\]/)).toBeTruthy();
    expect(t.sends).toHaveLength(0);
  });

  it('checks, sends the escaped message once, and shows it in the real layout', async () => {
    show();
    await screen.findByText(/Goes to 101 people/);
    type(subject(), 'December news');
    type(message(), 'Hello <script>x</script> $& friends');
    await waitFor(() => expect(screen.getByTitle('Preview of the email').getAttribute('srcdoc')).toMatch(/December news.*\$&amp; friends.*Zyra footer/s));
    fireEvent.click(screen.getByRole('button', { name: 'Check and send' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send to 101 people' }));
    expect(await screen.findByText('Subscribers page')).toBeTruthy();
    expect(t.sends).toHaveLength(1);
    expect(t.sends[0][0]).toBe('December news');
    expect(t.sends[0][1]).toContain('&lt;script&gt;');
    expect(t.sends[0][1]).not.toContain('<script>');
  });

  it('asks before a template replaces what was written, and brings an unfinished newsletter back', async () => {
    t.confirm = false;
    localStorage.setItem('newsletter_draft:u1', JSON.stringify({ subject: 'Half done', body: 'Words' }));
    const { unmount } = show();
    expect(subject().value).toBe('Half done');
    fireEvent.click(screen.getByRole('button', { name: /Monthly update/ }));
    expect(subject().value).toBe('Half done');
    unmount();
    show({ compose: { subject: 'From a template', body: 'New' } });
    expect(subject().value).toBe('From a template');
    fireEvent.click(screen.getByRole('button', { name: 'Open that one instead' }));
    expect(subject().value).toBe('Half done');
  });

  it('warns about sending twice when no answer comes back', async () => {
    t.fail = new Error('Network Error');
    show({ compose: { subject: 'News', body: 'Words' } });
    await screen.findByText(/Goes to 101 people/);
    fireEvent.click(screen.getByRole('button', { name: 'Check and send' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send to 101 people' }));
    expect((await screen.findByRole('alert')).textContent).toMatch(/may have started/);
  });
});
