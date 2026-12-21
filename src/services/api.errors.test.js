import { describe, it, expect, vi } from 'vitest';

// C-062: the API sends { error: { code, message } } but many pages read data.message.
// The client copies the message across so every page shows the API's own words.
let onError;
vi.mock('axios', () => {
  const client = {
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn((_ok, err) => { onError = err; }) },
    },
  };
  return { default: { create: vi.fn(() => client), post: vi.fn() } };
});

describe('API error messages (C-062)', () => {
  it('copies error.message and error.code into data.message and data.code', async () => {
    await import('./api');
    const error = {
      config: { url: '/payments/initialize' },
      response: { status: 400, data: { success: false, error: { code: 'PRICE_NOT_SET', message: 'This project needs a quote from our team before payment.' } } },
    };
    await expect(onError(error)).rejects.toBe(error);
    expect(error.response.data.message).toBe('This project needs a quote from our team before payment.');
    expect(error.response.data.code).toBe('PRICE_NOT_SET');
    expect(error.userMessage).toBe('This project needs a quote from our team before payment.');
  });

  it('keeps a message the API already put at the top', async () => {
    await import('./api');
    const error = { config: { url: '/x' }, response: { status: 400, data: { message: 'Top message', error: { message: 'Inner' } } } };
    await expect(onError(error)).rejects.toBe(error);
    expect(error.response.data.message).toBe('Top message');
  });
});
