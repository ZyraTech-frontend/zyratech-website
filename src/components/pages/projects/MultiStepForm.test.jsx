import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Bugs found in staging testing: clicking Next on step 2 sent the request straight away (skipping the
// review step), and Next did nothing, with no message, while a required field was empty.
let resolveSubmit;
const submitProjectRequest = vi.fn(() => new Promise((r) => { resolveSubmit = r; }));
vi.mock('../../../services/projectRequestService', () => ({ default: { submitProjectRequest: (...a) => submitProjectRequest(...a) } }));
vi.mock('react-redux', () => ({ useDispatch: () => vi.fn() }));
vi.mock('../../../utils/phoneValidation', () => ({
  validatePhoneNumber: () => ({ isValid: true }),
  getPhoneInputAttributes: () => ({}),
}));

import MultiStepForm from './MultiStepForm';

const set = (container, name, value) => {
  fireEvent.change(container.querySelector(`[name="${name}"]`), { target: { name, value } });
};
const clickNext = () => fireEvent.click(screen.getByRole('button', { name: /next/i }));

const fillStepOne = (container) => {
  set(container, 'fullName', 'Yaw Test');
  set(container, 'email', 'yaw.test@example.com');
  set(container, 'phone', '0240000000');
  set(container, 'company', 'Test Company');
};

const fillStepTwo = (container, { exactBudget = true } = {}) => {
  set(container, 'projectTitle', 'Test project');
  set(container, 'description', 'A sample project for testing.');
  set(container, 'budget', 'GHS 1,000 - GHS 5,000');
  if (exactBudget) set(container, 'exactBudgetAmount', '2000');
  set(container, 'timeline', '2-4 weeks');
  set(container, 'technologies', 'React');
  set(container, 'additionalNotes', 'None');
};

const renderForm = () => render(<MemoryRouter><MultiStepForm /></MemoryRouter>);

describe('Project request form', () => {
  beforeEach(() => { submitProjectRequest.mockClear(); });

  it('says which fields are missing instead of failing silently', () => {
    const { container } = renderForm();
    fillStepOne(container);
    clickNext();
    fillStepTwo(container, { exactBudget: false });
    expect(screen.getByRole('status').textContent).toMatch(/Exact budget amount/);
  });

  it('shows the review step after step 2 and does not send early', () => {
    const { container } = renderForm();
    fillStepOne(container);
    clickNext();
    fillStepTwo(container);
    clickNext();
    expect(screen.getByText(/Step 3 of 3/)).toBeTruthy();
    expect(submitProjectRequest).not.toHaveBeenCalled();
  });

  it('sends only once when Submit is clicked twice', async () => {
    const { container } = renderForm();
    fillStepOne(container);
    clickNext();
    fillStepTwo(container);
    clickNext();
    const form = container.querySelector('form');
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(submitProjectRequest).toHaveBeenCalledTimes(1);
    await act(async () => { resolveSubmit({ id: 'p1' }); });
  });

  it('a custom budget gets a quote, not a payment page (C-066)', async () => {
    const { container } = renderForm();
    fillStepOne(container);
    clickNext();
    fillStepTwo(container, { exactBudget: false });
    set(container, 'budget', 'custom');
    set(container, 'budgetCustom', 'About GHS 20,000');
    clickNext();
    fireEvent.submit(container.querySelector('form'));
    await act(async () => { resolveSubmit({ id: 'p2' }); });
    expect(screen.getByText('Request received')).toBeTruthy();
    expect(screen.getByText(/No payment is needed now/)).toBeTruthy();
  });
});
