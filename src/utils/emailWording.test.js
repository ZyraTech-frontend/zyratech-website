import { describe, expect, it } from 'vitest';
import { fromEditorHtml, lineToEditorHtml, toEditorHtml, toLink } from './emailWording';

describe('email wording', () => {
  it('turns details into chips and back without changing the wording', () => {
    const stored = '<p>Hi {{firstName}}, about <strong>{{courseName}}</strong> &amp; more.</p><ul><li>One</li></ul><p><a href="{{unsubscribeUrl}}">Unsubscribe</a></p>';
    const editor = toEditorHtml(stored);
    expect(editor).toContain('data-detail="firstName"');
    expect(editor).toContain('href="{{unsubscribeUrl}}"');
    expect(fromEditorHtml(editor)).toBe(stored);
  });
  it('removes the paragraph the editor puts inside list items', () => {
    expect(fromEditorHtml('<ul><li><p>One</p></li></ul>')).toBe('<ul><li>One</li></ul>');
  });
  it('treats a one-line field as text, not HTML', () => {
    expect(lineToEditorHtml('A <b> & {{firstName}}')).toBe('<p>A &lt;b&gt; &amp; <span data-detail="firstName"></span></p>');
  });
  it('accepts web and email addresses only', () => {
    expect(toLink('zyratechhub.com/training')).toBe('https://zyratechhub.com/training');
    expect(toLink('yaw.test@example.com')).toBe('mailto:yaw.test@example.com');
    expect(toLink('javascript:alert(1)')).toBeNull();
    expect(toLink('')).toBeNull();
  });
});
