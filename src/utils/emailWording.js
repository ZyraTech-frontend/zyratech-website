/**
 * Emails are stored with details written as {{firstName}}. In the editor each one is a chip, so
 * nobody has to type braces. These two functions turn one into the other.
 */
const TOKEN = /\{\{\s*([a-zA-Z][a-zA-Z0-9_]*)\s*\}\}/g;

const parse = (html) => new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body;

/** Stored wording -> editor HTML. Only text is touched, never a link address. */
export const toEditorHtml = (html) => {
  const body = parse(html || '');
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  texts.forEach((node) => {
    const parts = node.data.split(TOKEN); // text, key, text, key, text
    if (parts.length === 1) return;
    node.replaceWith(...parts.map((p, i) => {
      if (i % 2 === 0) return document.createTextNode(p);
      const chip = document.createElement('span');
      chip.setAttribute('data-detail', p);
      return chip;
    }));
  });
  return body.innerHTML;
};

/** Editor HTML -> stored wording. */
export const fromEditorHtml = (html) => {
  const body = parse(html || '');
  body.querySelectorAll('[data-detail]').forEach((el) => el.replaceWith(`{{${el.getAttribute('data-detail')}}}`));
  // The editor wraps each list item in a paragraph, which adds a gap in email apps
  body.querySelectorAll('li > p:only-child').forEach((p) => p.replaceWith(...p.childNodes));
  return body.innerHTML;
};

const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** A one-line field (subject, heading) as editor HTML. */
export const lineToEditorHtml = (text) => `<p>${toEditorHtml(escapeHtml(text))}</p>`;

/** "https://…", "name@site" and "site.com" as a safe link, or null. */
export const toLink = (input) => {
  const v = String(input || '').trim();
  if (/^[^\s@/:]+@[^\s@/]+\.[^\s@/]+$/.test(v)) return `mailto:${v}`;
  const url = /^(https?:\/\/|mailto:|tel:)/i.test(v) ? v : `https://${v}`;
  return /^(https?:\/\/[^\s"'<>]+\.[^\s"'<>]+|mailto:[^\s"'<>]+|tel:[+\d][\d\s-]+)$/i.test(url) ? url : null;
};

/** Pill for an email whose wording was changed. */
export const EDITED = { label: 'Edited', pill: 'bg-[#004fa2]/10 text-[#004fa2]', dot: 'bg-[#004fa2]' };
