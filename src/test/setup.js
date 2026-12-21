import { afterEach, beforeAll } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Mock IntersectionObserver for Framer Motion
beforeAll(() => {
  globalThis.IntersectionObserver = class IntersectionObserver {
    constructor() {}
    disconnect() {}
    observe() {}
    takeRecords() {
      return [];
    }
    unobserve() {}
  };
});

// Tests never use the real network (C-059). Pages that load data in a test without a mocked service
// get an immediate "network error" (their error state), instead of a real request that fails in the
// background after the test has finished.
const RealXHR = globalThis.XMLHttpRequest;
if (RealXHR) {
  globalThis.XMLHttpRequest = class OfflineXMLHttpRequest extends RealXHR {
    send() {
      setTimeout(() => {
        this.dispatchEvent(new ProgressEvent('error'));
        this.dispatchEvent(new ProgressEvent('loadend'));
      }, 0);
    }
  };
}
globalThis.fetch = () => Promise.reject(new TypeError('Network is disabled in tests'));

// Cleanup after each test
afterEach(() => {
  cleanup();
});
