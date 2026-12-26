import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';

const t = vi.hoisted(() => ({ calls: [], fail: null }));
vi.mock('react-redux', () => ({ useDispatch: () => () => {} }));
vi.mock('../../../services/paymentService', () => ({ default: { declineRefund: (...a) => { t.calls.push(a); return t.fail ? Promise.reject(t.fail) : Promise.resolve(); } } }));

import NoRefundDialog from './NoRefundDialog';

describe('No refund (C-142)', () => {
  it('needs a reason, stays open when it fails, and closes when saved', async () => {
    const closed = vi.fn();
    render(<NoRefundDialog payment={{ reference: 'ZT-1', amount: 350, studentName: 'Yaw Test' }} onClose={closed} />);
    const button = screen.getByRole('button', { name: 'No refund' });
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '   ' } });
    expect(button.disabled).toBe(true);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: ' Attended the first week ' } });
    t.fail = { userMessage: 'This payment is not waiting for a refund decision' };
    fireEvent.click(button);
    expect((await screen.findByRole('alert')).textContent).toMatch(/not waiting/);
    expect(closed).not.toHaveBeenCalled();
    t.fail = null;
    fireEvent.click(button);
    await vi.waitFor(() => expect(closed).toHaveBeenCalled());
    expect(t.calls[1]).toEqual(['ZT-1', 'Attended the first week']);
  });
});
