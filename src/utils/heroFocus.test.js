import { describe, it, expect } from 'vitest';
import { DEFAULT_FOCUS, focusOf, objectPosition, withFocus } from './heroFocus';

describe('heroFocus', () => {
  it('defaults to the top centre so heads stay in view', () => {
    expect(focusOf({})).toEqual(DEFAULT_FOCUS);
    expect(objectPosition(focusOf({}))).toBe('50% 0%');
  });
  it('reads the stored point from object or JSON content, clamped', () => {
    expect(focusOf({ content: { imagePosition: { x: 70, y: 30 } } })).toEqual({ x: 70, y: 30 });
    expect(focusOf({ content: '{"imagePosition":{"x":120,"y":-5}}' })).toEqual({ x: 100, y: 0 });
    expect(focusOf({ content: 'not json' })).toEqual(DEFAULT_FOCUS);
  });
  it('keeps other content keys when saving', () => {
    expect(JSON.parse(withFocus('{"note":"keep"}', { x: 40.4, y: 22.6 }))).toEqual({ note: 'keep', imagePosition: { x: 40, y: 23 } });
  });
});
