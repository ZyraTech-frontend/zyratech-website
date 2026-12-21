/**
 * Five states — Error. Turns any thrown error (axios or plain) into plain words, a next step and a short reference
 * code that staff can quote (e.g. "ERR-503-K7Q2"). The code is also logged to the console with the full error.
 */
export const OFFLINE_CODE = 'OFFLINE';

const randomTag = () => Math.random().toString(36).slice(2, 6).toUpperCase();

export function isOfflineError(error) {
  return !!error && (error.code === OFFLINE_CODE || (typeof navigator !== 'undefined' && navigator.onLine === false));
}

export function describeError(error) {
  if (!error) return null;
  if (typeof error === 'string') error = Object.assign(new Error(error), { plainMessage: error });
  if (error.__described) return error.__described;

  const status = error.response?.status ?? error.status;
  const serverMessage = error.response?.data?.message;
  let title = 'Something went wrong';
  let message = 'We couldn’t load this. Try again in a moment.';

  if (isOfflineError(error)) {
    title = 'You’re offline';
    message = 'Connect to the internet, then try again.';
  } else if (!status && (error.code === 'ERR_NETWORK' || error.message === 'Network Error')) {
    title = 'Can’t reach the server';
    message = 'The service may be down for a moment. Try again shortly.';
  } else if (error.code === 'ECONNABORTED') {
    title = 'This is taking too long';
    message = 'The server didn’t answer in time. Try again.';
  } else if (status === 401) {
    title = 'Your session has ended';
    message = 'Sign in again to continue.';
  } else if (status === 403) {
    title = 'You don’t have access';
    message = 'Ask a super admin to give you permission for this area.';
  } else if (status === 404) {
    title = 'Not found';
    message = 'It may have been moved or deleted.';
  } else if (status === 429) {
    title = 'Too many requests';
    message = 'Wait a minute, then try again.';
  } else if (status >= 500) {
    title = 'The service isn’t available right now';
    message = 'This is on our side, not yours. Try again in a few minutes.';
  } else if (serverMessage && status >= 400 && status < 500) {
    message = serverMessage;
  } else if (error.plainMessage) {
    message = error.plainMessage;
  }

  const code = `ERR-${isOfflineError(error) ? 'NET' : status || 'NET'}-${randomTag()}`;
  const described = { title, message, code, status };
  try {
    Object.defineProperty(error, '__described', { value: described, enumerable: false });
  } catch { /* frozen error: fine */ }
  console.error(`[${code}]`, error);
  return described;
}
