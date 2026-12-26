import React from 'react';
import { act, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

vi.mock('../../services/contentService', () => ({ default: { getPageTexts: async () => ({}) } }));
import SHARED from '../../content/pageText/shared';
import { setPages } from '../../content/pageText/store';
import ParallaxDivider from './ParallaxDivider';

it('shows the strip picture an admin chose, and the built-in one otherwise (C-127)', async () => {
  const { container } = render(<ParallaxDivider imageUrl="/images/parallax3.webp" />);
  const shown = () => container.querySelector('section').style.backgroundImage;
  await act(async () => {});
  expect(shown()).toContain('/images/parallax3.webp');
  act(() => setPages({ shared: { strips: { strip3Url: 'https://example.com/new.webp', strip4Url: 'https://example.com/other.webp' } } }));
  expect(shown()).toContain('https://example.com/new.webp');
  act(() => setPages({}));
  expect(shown()).toContain('/images/parallax3.webp');
});

it('every strip used on a page can be changed in the admin', () => {
  const files = import.meta.glob(['../../pages/public/**/*.jsx', '../pages/**/*.jsx'], { query: '?raw', import: 'default', eager: true });
  const used = new Set(Object.values(files).flatMap((code) => code.match(/\/images\/parallax\d+\.webp/g) || []));
  const editable = Object.values(SHARED.sections.strips.fields).map((f) => f.value);
  expect([...used].filter((u) => !editable.includes(u))).toEqual([]);
});
