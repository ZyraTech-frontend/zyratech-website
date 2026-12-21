/**
 * Password rules for every admin password form (C-076). Same rules as the API
 * (zyraSver src/modules/auth/validators.ts): 8+ characters, upper, lower, number, one of !@#$%^&*.
 */
export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'An uppercase letter (A–Z)', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'A lowercase letter (a–z)', test: (p) => /[a-z]/.test(p) },
  { id: 'number', label: 'A number (0–9)', test: (p) => /[0-9]/.test(p) },
  { id: 'symbol', label: 'A symbol: ! @ # $ % ^ & *', test: (p) => /[!@#$%^&*]/.test(p) },
];

/** [{ id, label, met }] for the checklist. */
export const checkPassword = (password = '') => PASSWORD_RULES.map((r) => ({ id: r.id, label: r.label, met: r.test(password) }));

/** First rule that isn't met, as a sentence, or null when the password is fine. */
export const passwordProblem = (password = '') => {
  if (!password) return 'Enter a new password';
  const miss = PASSWORD_RULES.find((r) => !r.test(password));
  return miss ? `Your password needs ${miss.label.charAt(0).toLowerCase()}${miss.label.slice(1)}` : null;
};

/** 0-4 for the strength bar: rules met, with a bonus for 12+ characters. */
export const passwordScore = (password = '') => {
  const met = PASSWORD_RULES.filter((r) => r.test(password)).length;
  if (!password) return 0;
  if (met <= 2) return 1;
  if (met <= 4) return 2;
  return password.length >= 12 ? 4 : 3;
};
export const SCORE_LABELS = ['', 'Weak', 'Getting there', 'Strong', 'Very strong'];
