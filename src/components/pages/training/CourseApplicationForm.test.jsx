import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

// C-053: the form only asked for a CV and motivation when the course page passed a category, which it
// never did, so every course was treated as basic. The form now uses the course's saved category.
let course;
vi.mock('../../../services/trainingService', () => ({ default: { getCourse: vi.fn(() => Promise.resolve(course)) } }));
const submitApplication = vi.fn(() => Promise.resolve({ id: 'a1' }));
vi.mock('../../../services/trainingApplicationService', () => ({ default: { submitApplication: (...a) => submitApplication(...a) } }));
const saveDraft = vi.fn(() => Promise.resolve(true));
vi.mock('../../../services/applicationDraftService', () => ({ default: { saveDraft: (...a) => saveDraft(...a) } }));
vi.mock('react-redux', () => ({ useDispatch: () => vi.fn() }));
vi.mock('../../../hooks/useSEO', () => ({ default: () => {} }));
vi.mock('./TrainingBreadcrumb', () => ({ default: () => <nav /> }));

import CourseApplicationForm from './CourseApplicationForm';

// Open the form on the "Professional Info" step (index 3) through its saved-draft feature.
const openOnCvStep = (state) => {
  localStorage.setItem('trainingApplicationDraft', JSON.stringify({ courseId: 'c1', stepIndex: 3, formData: {} }));
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/training/course/c1/apply', state }]}>
      <Routes>
        <Route path="/training/course/:courseId/apply" element={<CourseApplicationForm />} />
      </Routes>
    </MemoryRouter>
  );
};

const cvLabel = () => screen.getByText(/CV \/ Resume/).parentElement.textContent;

const openOnFirstStep = (state) => render(
  <MemoryRouter initialEntries={[{ pathname: '/training/course/c1/apply', state }]}>
    <Routes>
      <Route path="/training/course/:courseId/apply" element={<CourseApplicationForm />} />
    </Routes>
  </MemoryRouter>
);

describe('Course application form', () => {
  beforeEach(() => { localStorage.clear(); saveDraft.mockClear(); });

  it('requires a CV for an advanced course opened from a link (no state)', async () => {
    course = { id: 'c1', title: 'Advanced Cloud', category: 'advanced' };
    openOnCvStep(undefined);
    expect(await screen.findByText(/Advanced Cloud/)).toBeTruthy();
    expect(cvLabel()).toMatch(/\*/);
    expect(cvLabel()).not.toMatch(/optional/);
  });

  it('keeps the CV optional for a basic course', async () => {
    course = { id: 'c1', title: 'Graphic Design', category: 'basic' };
    openOnCvStep({ courseTitle: 'Graphic Design', category: 'basic' });
    expect(await screen.findByText(/Graphic Design/)).toBeTruthy();
    expect(cvLabel()).toMatch(/optional/);
  });

  it('does not send the application before the last step (C-062)', async () => {
    course = { id: 'c1', title: 'Graphic Design', category: 'basic' };
    const { container } = openOnCvStep({ courseTitle: 'Graphic Design', category: 'basic' });
    await screen.findByText(/Graphic Design/);
    fireEvent.submit(container.querySelector('form'));
    expect(submitApplication).not.toHaveBeenCalled();
  });

  it('does not save a draft unless the consent checkbox is ticked (C-091)', async () => {
    course = { id: 'c1', title: 'Graphic Design', category: 'basic' };
    openOnFirstStep({ courseTitle: 'Graphic Design', category: 'basic' });
    await screen.findByText(/Graphic Design/);

    fireEvent.change(screen.getByPlaceholderText('name@example.com'), { target: { value: 'yaw.test@example.com' } });
    fireEvent.click(screen.getByText('Continue'));

    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('saves a draft with consent once an email is entered (C-091)', async () => {
    course = { id: 'c1', title: 'Graphic Design', category: 'basic' };
    openOnFirstStep({ courseTitle: 'Graphic Design', category: 'basic' });
    await screen.findByText(/Graphic Design/);

    fireEvent.change(screen.getByPlaceholderText('name@example.com'), { target: { value: 'yaw.test@example.com' } });
    fireEvent.click(screen.getByRole('checkbox'));

    expect(saveDraft).toHaveBeenCalledWith(expect.objectContaining({
      courseId: 'c1',
      email: 'yaw.test@example.com',
      consent: true
    }));
  });
});
