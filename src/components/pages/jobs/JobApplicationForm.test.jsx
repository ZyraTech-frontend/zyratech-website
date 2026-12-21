import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';

// Bug found in staging testing: one application was sent twice. The Next button turned into the Submit
// button during the click, so the form could be sent before the review step. Sending is now only
// allowed from the review step, and only once.
const submitJobApplication = vi.fn(() => Promise.resolve({ id: 'a1' }));
vi.mock('../../../services/jobsService', () => ({ default: { submitJobApplication: (...a) => submitJobApplication(...a) } }));
vi.mock('../../../services/emailNotificationService', () => ({ default: { sendJobApplicationConfirmation: vi.fn() } }));

import JobApplicationForm from './JobApplicationForm';

describe('Job application form', () => {
  it('does not send the application before the review step', () => {
    const { container } = render(<JobApplicationForm job={{ id: 'j1', title: 'Test Job' }} onSubmit={() => {}} />);
    fireEvent.submit(container.querySelector('form'));
    expect(submitJobApplication).not.toHaveBeenCalled();
  });
});
