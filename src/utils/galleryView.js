/** Helpers for the admin Gallery screens (C-144). */
export const ALBUM_STATUS = {
  published: { label: 'On the website', pill: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  draft: { label: 'Draft', pill: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
};
export const CATEGORIES = ['events', 'training', 'community'];
export const categoryText = (c) => (c ? c.charAt(0).toUpperCase() + c.slice(1) : 'No category');
export const photosOf = (album) => album?.media || [];
export const coverOf = (album) => album?.coverImageUrl || photosOf(album).find((m) => m.type !== 'video')?.url || null;
export const photoCount = (n) => `${n} ${n === 1 ? 'photo' : 'photos'}`;

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX = 10 * 1024 * 1024; // the API's limit
/** Why a file can't be uploaded, or null. */
export const fileProblem = (file) => {
  if (!TYPES.includes(file.type)) return 'Not a JPG, PNG, WebP or GIF picture';
  if (file.size > MAX) return 'Bigger than 10 MB';
  return null;
};

/** The list with one item moved to another place. */
export const moved = (list, from, to) => {
  if (from === to || from < 0 || to < 0 || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
