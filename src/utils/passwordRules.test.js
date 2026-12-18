import { describe, expect, it } from 'vitest';
import { checkPassword, passwordProblem, passwordScore } from './passwordRules';

describe('password rules (same as the API)', () => {
  it('needs all five rules', () => {
    expect(passwordProblem('')).toBe('Enter a new password');
    expect(passwordProblem('short')).toMatch(/at least 8 characters/);
    expect(passwordProblem('ALLUPPER1!')).toMatch(/lowercase/);
    expect(passwordProblem('Abcdefgh1')).toMatch(/symbol/);
    expect(passwordProblem('Abcdefg1!')).toBeNull();
  });
  it('checklist and score', () => {
    expect(checkPassword('Abcdefg1!').every((r) => r.met)).toBe(true);
    expect(checkPassword('abc').filter((r) => r.met).map((r) => r.id)).toEqual(['lower']);
    expect(passwordScore('')).toBe(0);
    expect(passwordScore('abc')).toBe(1);
    expect(passwordScore('Abcdefg1!')).toBe(3);
    expect(passwordScore('Abcdefgh12!x')).toBe(4);
  });
});
