import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ScrollToTop from './ScrollToTop';
import useKeptState from '../hooks/useKeptState';

let height;
const List = () => {
  const go = useNavigate();
  const [q, setQ] = useKeptState('search', '');
  return <><input aria-label="search" value={q} onChange={(e) => setQ(e.target.value)} /><button onClick={() => go('/item')}>open</button></>;
};
const Item = () => { const go = useNavigate(); return <><button onClick={() => go(-1)}>back</button><button onClick={() => go('/list')}>link</button></>; };
const show = () => render(<MemoryRouter initialEntries={['/list']}><ScrollToTop /><Routes><Route path="/list" element={<List />} /><Route path="/item" element={<Item />} /></Routes></MemoryRouter>);
const click = (name) => fireEvent.click(screen.getByText(name));
const scrollBy = (y) => { window.scrollY = y; fireEvent.scroll(window); };

describe('going back returns to the same place (C-135)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'Date'] });
    height = 5000;
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockImplementation(() => height);
    window.scrollTo = vi.fn(({ top }) => { window.scrollY = top; });
  });
  afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

  it('starts a new page at the top, and goes back to the old place with the search still there', () => {
    show();
    fireEvent.change(screen.getByLabelText('search'), { target: { value: 'python' } });
    scrollBy(1200);
    click('open');
    expect(window.scrollY).toBe(0);
    click('back');
    expect(window.scrollY).toBe(1200);
    expect(screen.getByLabelText('search').value).toBe('python');
    click('open'); click('link');
    expect(window.scrollY).toBe(0);
    expect(screen.getByLabelText('search').value).toBe('');
  });

  it('waits for the page to grow, and lets go when the visitor scrolls first', () => {
    show(); scrollBy(1500); click('open');
    height = 900; click('back');
    expect(window.scrollY).toBe(0);
    height = 5000; act(() => { vi.advanceTimersByTime(50); });
    expect(window.scrollY).toBe(1500);

    click('open'); height = 900; click('back');
    fireEvent.wheel(window);
    height = 5000; act(() => { vi.advanceTimersByTime(4000); });
    expect(window.scrollY).toBe(0);
  });
});
