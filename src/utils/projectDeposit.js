/**
 * Deposit preview for the project payment page (C-074). The deposit is 60% of the amount the
 * client chose (C-066); the API sets the real figures and the fee. Returns null when the
 * budget isn't a plain amount (e.g. "Custom").
 */
export const DEPOSIT_SHARE = 0.6;

export const depositPreview = (budget) => {
  const amount = Number(String(budget ?? '').replace(/[^\d.]/g, ''));
  if (!Number.isFinite(amount) || amount <= 0 || /[a-z]/i.test(String(budget).replace(/ghs|cedis?/gi, ''))) return null;
  const deposit = Math.round(amount * DEPOSIT_SHARE * 100) / 100;
  return { amount, deposit, balance: Math.round((amount - deposit) * 100) / 100 };
};
