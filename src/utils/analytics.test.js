import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('analytics consent (C-048)', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    delete window.gtag;
    delete window.dataLayer;
    document.head.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
  });

  it('asks again: no answer stored, and the old banner answer does not count', async () => {
    localStorage.setItem('cookieConsent', JSON.stringify({ analytics: true }));
    const a = await import('./analytics');
    expect(a.readConsent()).toBeNull();
  });

  it('saves the answer and clears the old one', async () => {
    localStorage.setItem('cookieConsent', '{}');
    const a = await import('./analytics');
    a.saveConsent('declined');
    expect(a.readConsent()).toBe('declined');
    expect(localStorage.getItem('cookieConsent')).toBeNull();
  });

  it('never loads Google Analytics without an ID, even after Accept', async () => {
    const a = await import('./analytics');
    a.saveConsent('accepted');
    a.trackPageView('/about');
    expect(window.gtag).toBeUndefined();
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  });
});
