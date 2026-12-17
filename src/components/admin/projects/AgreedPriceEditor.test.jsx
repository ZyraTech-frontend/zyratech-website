import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const setAgreedPrice = vi.fn((id, price) => Promise.resolve({ id, agreedPrice: price }));
vi.mock('../../../services/projectRequestService', () => ({ default: { setAgreedPrice: (...a) => setAgreedPrice(...a) } }));

import AgreedPriceEditor from './AgreedPriceEditor';

describe('Agreed project price (C-060)', () => {
  it('shows the 60% deposit and saves the price', async () => {
    const onSaved = vi.fn();
    render(<AgreedPriceEditor request={{ id: 'p1', agreedPrice: null }} onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText(/Agreed price/), { target: { value: '8000' } });
    expect(screen.getByText(/deposit of GHS 4,800.00/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(setAgreedPrice).toHaveBeenCalledWith('p1', 8000);
    expect(await screen.findByText('Saved.')).toBeTruthy();
    expect(onSaved).toHaveBeenCalled();
  });

  it('refuses an amount that is not a price', () => {
    render(<AgreedPriceEditor request={{ id: 'p1', agreedPrice: null }} />);
    fireEvent.change(screen.getByLabelText(/Agreed price/), { target: { value: '12.345' } });
    expect(screen.getByRole('button', { name: 'Save' }).disabled).toBe(true);
  });

  it('shows the reason when the API refuses (price locked after payment)', async () => {
    setAgreedPrice.mockRejectedValueOnce({ response: { data: { message: 'A payment for this project is already complete, so the agreed price can no longer change' } } });
    render(<AgreedPriceEditor request={{ id: 'p1', agreedPrice: 5000 }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/already complete/);
  });
});
