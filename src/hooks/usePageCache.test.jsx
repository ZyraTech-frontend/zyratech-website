import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { rootReducer } from '../store';
import { logoutUser } from '../store/slices/authSlice';
import usePageCache, { MAX_AGE_MS } from './usePageCache';

let store;
const signedIn = (id) => ({ ...rootReducer(undefined, { type: '@@init' }), auth: { ...rootReducer(undefined, { type: '@@init' }).auth, user: { id } } });
const wrapper = ({ children }) => <Provider store={store}>{children}</Provider>;
const open = (load) => renderHook(() => usePageCache('list', load), { wrapper });
const later = () => { let done, fail; const p = new Promise((a, b) => { done = a; fail = b; }); return { p, done, fail }; };
const seen = async (load) => { const h = open(load); await waitFor(() => expect(h.result.current.loading).toBe(false)); h.unmount(); };

describe('usePageCache (C-129)', () => {
  beforeEach(() => { store = configureStore({ reducer: rootReducer, preloadedState: signedIn('u1') }); });

  it('loads once with a skeleton, then shows the kept list at once and refreshes it quietly', async () => {
    await seen(async () => ['old']);
    const next = later();
    const { result } = open(() => next.p);
    expect(result.current).toMatchObject({ data: ['old'], loading: false, refreshing: true });
    await act(async () => next.done(['new']));
    expect(result.current).toMatchObject({ data: ['new'], refreshing: false });
  });

  it('keeps the list and says so when a refresh fails; a first load that fails is an error', async () => {
    const first = open(() => Promise.reject(new Error('down')));
    await waitFor(() => expect(first.result.current.error?.message).toBe('down'));
    first.unmount();
    await seen(async () => ['old']);
    const { result } = open(() => Promise.reject(new Error('down')));
    await waitFor(() => expect(result.current.refreshing).toBe(false));
    expect(result.current).toMatchObject({ data: ['old'], error: null });
    expect(store.getState().ui.notifications.at(-1).message).toMatch(/Couldn't refresh/);
  });

  it('shows nothing old once access was taken away', async () => {
    await seen(async () => ['private']);
    const { result } = open(() => Promise.reject(Object.assign(new Error('no'), { response: { status: 403 } })));
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.data).toBeUndefined();
  });

  it('a change made while a refresh is on its way is not undone, and the list is asked for again', async () => {
    await seen(async () => ['a', 'b']);
    const old = later();
    const load = vi.fn().mockReturnValueOnce(old.p).mockResolvedValue(['a', 'c']);
    const { result } = open(load);
    act(() => result.current.setData((d) => d.filter((x) => x !== 'b')));
    expect(result.current.data).toEqual(['a']);
    await act(async () => old.done(['a', 'b']));
    expect(result.current.data).toEqual(['a', 'c']);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('does not show a list older than ten minutes', async () => {
    await seen(async () => ['old']);
    const now = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + MAX_AGE_MS + 1000);
    const { result } = open(() => new Promise(() => {}));
    expect(result.current).toMatchObject({ data: undefined, loading: true });
    now.mockRestore();
  });

  it('signing out empties everything, and an answer that arrives afterwards is not kept', async () => {
    await seen(async () => ['private']);
    const slow = later();
    open(() => slow.p);
    act(() => { store.dispatch({ type: logoutUser.fulfilled.type }); });
    expect(store.getState().auth.user).toBeNull();
    await act(async () => slow.done(['private again']));
    expect(store.getState().pageCache).toEqual({});
  });
});
