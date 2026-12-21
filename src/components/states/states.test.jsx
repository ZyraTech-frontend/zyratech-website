import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import {
  DataState,
  EmptyState,
  ErrorState,
  OfflineBanner,
  TableStateRows,
  describeError,
  LOADING_DELAY_MS,
  LOADING_MIN_MS,
} from './index';

const Skel = () => <div data-testid="skeleton" />;

const setOnline = (value) => {
  Object.defineProperty(window.navigator, 'onLine', { configurable: true, get: () => value });
  act(() => {
    window.dispatchEvent(new Event(value ? 'online' : 'offline'));
  });
};

describe('Five states — loading', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('draws nothing at first, then the skeleton after the delay', () => {
    render(<DataState loading isEmpty skeleton={<Skel />}>content</DataState>);
    expect(screen.queryByTestId('skeleton')).toBeNull();
    act(() => vi.advanceTimersByTime(LOADING_DELAY_MS + 10));
    expect(screen.getByTestId('skeleton')).toBeInTheDocument();
  });

  it('never flashes the skeleton for a fast response', () => {
    const { rerender } = render(<DataState loading isEmpty skeleton={<Skel />}>content</DataState>);
    act(() => vi.advanceTimersByTime(LOADING_DELAY_MS / 2));
    rerender(<DataState loading={false} isEmpty={false} skeleton={<Skel />}>content</DataState>);
    expect(screen.queryByTestId('skeleton')).toBeNull();
    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('keeps the skeleton on screen for the minimum time once shown', () => {
    const { rerender } = render(<DataState loading isEmpty skeleton={<Skel />}>content</DataState>);
    act(() => vi.advanceTimersByTime(LOADING_DELAY_MS + 10));
    // data arrives but the list is still empty → skeleton must not flicker away instantly
    rerender(<DataState loading={false} isEmpty skeleton={<Skel />} empty={{ message: 'Nothing yet.' }} />);
    expect(screen.getByTestId('skeleton')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(LOADING_MIN_MS));
    expect(screen.getByText('Nothing yet.')).toBeInTheDocument();
  });
});

describe('Five states — empty, error, populated', () => {
  it('shows one sentence and one action when empty', () => {
    const onAction = vi.fn();
    render(<EmptyState message="No courses yet." actionLabel="Add course" onAction={onAction} />);
    expect(screen.getByText('No courses yet.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Add course' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('shows plain words, a reference code and "Try again" on error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onRetry = vi.fn();
    render(<ErrorState error={{ response: { status: 503 } }} onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('The service isn’t available right now');
    expect(screen.getByText(/^ERR-503-[A-Z0-9]{4}$/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledWith();
  });

  it('renders children when populated', () => {
    render(<DataState loading={false} isEmpty={false}>rows here</DataState>);
    expect(screen.getByText('rows here')).toBeInTheDocument();
  });

  it('never reports an outage as "not found"', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(describeError({ response: { status: 500 } }).title).not.toMatch(/not found/i);
    expect(describeError({ code: 'ERR_NETWORK', message: 'Network Error' }).title).toBe('Can’t reach the server');
    expect(describeError({ response: { status: 404 } }).title).toBe('Not found');
    expect(describeError('Plain text from a store').message).toBe('Plain text from a store');
  });

  it('renders table rows for tables', () => {
    render(
      <table>
        <tbody>
          <TableStateRows colSpan={3} loading={false} error={null} empty={{ message: 'No articles yet.' }} />
        </tbody>
      </table>
    );
    expect(screen.getByText('No articles yet.')).toBeInTheDocument();
  });
});

describe('Five states — offline', () => {
  afterEach(() => setOnline(true));

  it('shows a quiet banner and marks the page offline', () => {
    render(<OfflineBanner />);
    expect(screen.queryByRole('status')).toBeNull();
    setOnline(false);
    expect(screen.getByRole('status')).toHaveTextContent('You’re offline');
    expect(document.documentElement.hasAttribute('data-offline')).toBe(true);
    setOnline(true);
    expect(document.documentElement.hasAttribute('data-offline')).toBe(false);
  });

  it('keeps already-loaded content readable when a refresh fails offline', () => {
    render(
      <DataState loading={false} error={{ code: 'OFFLINE' }} isEmpty={false}>
        loaded rows
      </DataState>
    );
    expect(screen.getByText('loaded rows')).toBeInTheDocument();
  });
});

describe('DataState function children', () => {
  it('only builds the content once the data exists', () => {
    const build = vi.fn(() => <p>ready</p>);
    const { rerender } = render(<DataState loading isEmpty skeleton={<Skel />}>{build}</DataState>);
    expect(build).not.toHaveBeenCalled();
    rerender(<DataState loading={false} isEmpty={false} skeleton={<Skel />}>{build}</DataState>);
    expect(screen.getByText('ready')).toBeTruthy();
  });
});
