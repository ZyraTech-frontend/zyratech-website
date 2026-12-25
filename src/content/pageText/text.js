/**
 * Editable page text (C-114). Each file in this folder describes one page: its sections, their original words, and how
 * the admin form labels them. Only what an admin changed is stored by the API, so the words here stay the fallback.
 *
 * Section: { label, path (when it is not the page's own), noHide, fields: { name: { label, value, rows, max, optional } }, lists: { name: { one, fixed, fields, values } } }
 * Field names decide the kind: "...Url" is a picture, "...Path" is a link, everything else is text.
 */
export const DEFAULT_MAX = 200;
export const LONG_MAX = 1500;
export const maxOf = (field) => field.max || (field.rows ? LONG_MAX : DEFAULT_MAX);

/** The words of one section: what was saved, over the originals. */
export const sectionText = (section, saved) => {
  const text = { hidden: !section.noHide && saved?.hidden === true };
  for (const [name, f] of Object.entries(section.fields || {})) text[name] = typeof saved?.[name] === 'string' && (saved[name] || f.optional) ? saved[name] : f.value;
  for (const [name, list] of Object.entries(section.lists || {})) {
    const items = saved?.[name];
    const usable = Array.isArray(items) && items.length > 0 && (!list.fixed || items.length === list.values.length);
    text[name] = (usable ? items : list.values).map((item) => Object.fromEntries(Object.keys(list.fields).map((f) => [f, item?.[f] ?? ''])));
  }
  return text;
};

export const pageText = (def, saved) => Object.fromEntries(Object.entries(def.sections).map(([name, s]) => [name, sectionText(s, saved?.[name])]));

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Only the parts that differ from the originals: this is what gets stored. */
export const changedOnly = (def, page) => {
  const original = pageText(def);
  const out = {};
  for (const [name, section] of Object.entries(page)) {
    const changed = Object.fromEntries(Object.entries(section).filter(([field, v]) => !same(v, original[name][field])));
    if (Object.keys(changed).length) out[name] = changed;
  }
  return out;
};

/** Messages under the same keys the API uses, e.g. "hero.title" or "faq.items.0.question". */
export const missingText = (def, page) => {
  const errors = {};
  const check = (key, f, v) => { if (!f.optional && !String(v).trim()) errors[key] = "This can't be empty"; };
  for (const [name, section] of Object.entries(def.sections)) {
    for (const [field, f] of Object.entries(section.fields || {})) check(`${name}.${field}`, f, page[name][field]);
    for (const [list, l] of Object.entries(section.lists || {})) page[name][list].forEach((item, i) => Object.entries(l.fields).forEach(([field, f]) => check(`${name}.${list}.${i}.${field}`, f, item[field])));
  }
  return errors;
};

/** A box with one entry per line, as a list. */
export const lines = (value) => String(value || '').split('\n').map((l) => l.trim()).filter(Boolean);
