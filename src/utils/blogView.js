/**
 * Blog helpers shared by the public blog and the admin blog screens (C-079).
 * Articles here are already normalised by blogService.normalizeArticle.
 */

/** Article body is plain text: blank lines start a new paragraph. */
export const paragraphs = (text) =>
  String(text || '')
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

const time = (a) => new Date(a?.publishedAt || a?.createdAt || 0).getTime() || 0;

/** Newest first. */
export const byNewest = (list) => [...(list || [])].sort((a, b) => time(b) - time(a));

/** The newest article tagged "featured", or else the newest article. */
export const pickFeatured = (articles) => {
  const sorted = byNewest(articles);
  return sorted.find((a) => a.featured) || sorted[0] || null;
};

/** Up to n other articles: same category first, then the newest of the rest. */
export const relatedTo = (article, list, n = 3) => {
  if (!article) return [];
  const others = byNewest(list).filter((a) => a.slug !== article.slug && a.id !== article.id);
  const same = others.filter((a) => a.category === article.category);
  const rest = others.filter((a) => a.category !== article.category);
  return [...same, ...rest].slice(0, n);
};

/** Category names in use, most used first. */
export const blogCategories = (articles) => {
  const counts = new Map();
  (articles || []).forEach((a) => { if (a.category) counts.set(a.category, (counts.get(a.category) || 0) + 1); });
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, count]) => ({ name, count }));
};

/** Counts for the admin stats row; works on the whole list, not one page. */
export const articleStats = (articles) => {
  const list = articles || [];
  return {
    total: list.length,
    published: list.filter((a) => a.status === 'published').length,
    drafts: list.filter((a) => a.status === 'draft').length,
    archived: list.filter((a) => a.status === 'archived').length,
    featured: list.filter((a) => a.featured && a.status === 'published').length,
    categories: blogCategories(list).length,
  };
};

const day = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** "Published 1 Nov 2026" / "Draft, created 3 Dec 2026" for admin screens. */
export const publishText = (a) => {
  if (!a) return '';
  if (a.status === 'published' && a.publishedAt) return `Published ${day(a.publishedAt)}`;
  if (a.status === 'published') return 'Published';
  const label = a.status === 'archived' ? 'Archived' : 'Draft';
  return a.createdAt ? `${label}, created ${day(a.createdAt)}` : label;
};

/** Long public date: "1 November 2026". Falls back to the month text from normalizeArticle. */
export const longDate = (a) => {
  const d = a?.publishedAt || a?.createdAt;
  if (!d) return a?.date || '';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

/** Tags without the "featured" marker. */
export const visibleTags = (a) => (a?.tags || []).filter((t) => String(t).toLowerCase() !== 'featured');

/** Tags with "featured" switched on or off. */
export const withFeatured = (tags, on) => {
  const rest = (tags || []).filter((t) => String(t).toLowerCase() !== 'featured');
  return on ? [...rest, 'featured'] : rest;
};

/** Search on title, excerpt, category and tags. */
export const matchesSearch = (a, q) => {
  const s = String(q || '').trim().toLowerCase();
  if (!s) return true;
  return [a.title, a.excerpt, a.category, a.slug, ...(a.tags || [])].some((v) => String(v || '').toLowerCase().includes(s));
};
