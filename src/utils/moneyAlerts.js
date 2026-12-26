/** Words for the payment alerts (C-141). */
import { formatGHS } from './dashboardOverview';

export const alertMessage = (e) => {
  if (e.type === 'payment') return { type: 'success', message: `Payment received: ${formatGHS(e.amount)} from ${e.name}` };
  if (e.type === 'refund') return { type: 'info', message: `Refund sent: ${formatGHS(e.amount)} to ${e.name}` };
  if (e.money === 'due') return { type: 'warning', message: `Refund needed: ${e.name} was rejected after paying ${formatGHS(e.amount)}` };
  return { type: 'info', message: `${e.name} was rejected. ${{ refunded: 'Already refunded.', kept: 'No refund.' }[e.money] || 'Nothing was paid.'}` };
};

/** The number on the bell: refunds still to send, plus anything new since the person last looked. */
export const bellCount = (data, seen) => (data
  ? data.refundsDue.length + data.feed.filter((e) => !seen.includes(e.id) && !(e.type === 'rejection' && e.money === 'due')).length
  : 0);
