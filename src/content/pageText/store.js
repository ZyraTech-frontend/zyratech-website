/** What admins changed on the public pages: loaded once per visit, shared by every section (C-114). */
import contentService from '../../services/contentService';

const KEY = 'zth_pages';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

let pages = read(); // the copy from the last visit, so old words don't flash first
let asked = false;
const listeners = new Set();

export const setPages = (next) => {
  pages = next || {};
  try { localStorage.setItem(KEY, JSON.stringify(pages)); } catch { /* storage blocked: the originals show first */ }
  listeners.forEach((l) => l());
};
export const getPages = () => pages;
export const subscribe = (listener) => {
  listeners.add(listener);
  if (!asked) {
    asked = true;
    // On failure the page keeps the words it already shows
    Promise.resolve().then(() => contentService.getPageTexts()).then(setPages).catch(() => { asked = false; });
  }
  return () => listeners.delete(listener);
};
