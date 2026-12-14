// Shared number formatting for the analytics screens
export const ghs = (n) =>
  `GHS ${Number(n || 0).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '0%');
