/**
 * Where a hero photo stays in view when the screen crops it (C-084).
 * Stored per slide in the content item's JSON `content` as { imagePosition: { x, y } } (percent).
 * Default: top centre, so people's heads are not cut off on wide screens.
 */
export const DEFAULT_FOCUS = { x: 50, y: 0 };

const clamp = (n) => Math.min(100, Math.max(0, Math.round(Number(n))));

const parse = (content) => {
  if (!content) return {};
  if (typeof content === 'string') { try { return JSON.parse(content) || {}; } catch { return {}; } }
  return typeof content === 'object' ? content : {};
};

export const focusOf = (slide) => {
  const p = parse(slide?.content)?.imagePosition;
  if (p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y))) return { x: clamp(p.x), y: clamp(p.y) };
  return { ...DEFAULT_FOCUS };
};

export const objectPosition = (f) => `${clamp(f?.x ?? 50)}% ${clamp(f?.y ?? 0)}%`;

/** Content JSON string with the focus set, keeping any other keys already stored. */
export const withFocus = (content, f) => JSON.stringify({ ...parse(content), imagePosition: { x: clamp(f.x), y: clamp(f.y) } });
