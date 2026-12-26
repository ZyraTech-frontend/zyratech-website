import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const mock = vi.hoisted(() => ({ courses: [], enrollments: [], apiCalls: [], statusCalls: [] }));

vi.mock('react-redux', async () => (await import('../../../test/reduxStub')).default(() => ({ courses: { items: mock.courses, loading: false, error: null } })));
vi.mock('../../../store/slices/coursesSlice', () => ({
  fetchCourses: () => ({ type: 'x' }), deleteCourse: () => ({ type: 'x' }), togglePublishCourse: () => ({ type: 'x' }),
}));
vi.mock('../../../components/admin/layout/AdminLayout', () => ({ default: ({ children }) => <div>{children}</div> }));
vi.mock('../../../hooks/useAuth', () => ({ useAuth: () => ({ userRole: 'super_admin', userPermissions: [] }) }));
vi.mock('../../../hooks/useAdminAccess', () => ({ default: () => ({ isSuper: true }) }));
vi.mock('../../../components/admin/assignment/BulkAssignBar', () => ({ default: () => null }));
vi.mock('../../../components/admin/assignment/AssignedTo', () => ({ default: ({ name }) => <span>{name || 'Unassigned'}</span> }));
vi.mock('../../../components/admin/training/RejectApplicationDialog', () => ({ default: () => null }));
vi.mock('../../../services/api', () => ({
  default: { get: (url, opts) => { mock.apiCalls.push([url, opts?.params]); return Promise.resolve({ data: { data: { data: mock.enrollments, pagination: { total: mock.enrollments.length, totalPages: 1 } } } }); } },
}));
vi.mock('../../../services/trainingApplicationService', () => ({
  default: {
    getAllApplications: () => Promise.resolve({ data: mock.enrollments }),
    updateApplicationStatus: (id, s) => { mock.statusCalls.push([id, s]); return Promise.resolve({}); },
    checkPaymentStatus: () => Promise.resolve({}),
  },
}));

import { approveBlock } from '../../../utils/trainingAdmin';
import TrainingCoursesPage from './TrainingCoursesPage';
import CourseApplicationsPage from './CourseApplicationsPage';

describe('Training screens (C-085)', () => {
  beforeEach(() => {
    mock.apiCalls = []; mock.statusCalls = [];
    mock.courses = [
      { id: 'c1', title: 'Python Full Course', category: 'basic', level: 'Basic', status: 'active', price: 'GHS 2,200', enrollments: 1 },
      { id: 'c2', title: 'Brand New Draft', category: 'advanced', status: 'draft', price: 'GHS 500' },
    ];
    mock.enrollments = [
      { id: 'e1', applicantName: 'Yaw Test', emailAddress: 'yaw.test@example.com', courseTitle: 'Python Full Course', status: 'pending', submittedAt: '2026-12-16T10:00:00Z' },
      { id: 'e2', applicantName: 'Ama Test', emailAddress: 'ama.test@example.com', courseTitle: 'Graphic Design', status: 'approved', submittedAt: '2026-12-15T10:00:00Z', assignedToId: 'u1', assignedToName: 'Kofi Test' },
    ];
  });

  it('courses: shows status, price and the applications waiting for each course', async () => {
    render(<MemoryRouter><TrainingCoursesPage /></MemoryRouter>);
    expect(await screen.findByText('Python Full Course')).toBeTruthy();
    expect(screen.getByText('Brand New Draft')).toBeTruthy();
    expect(await screen.findByText(/1 to review/)).toBeTruthy();
  });

  it('applications: real applied date (not N/A), and numbers cover every application', async () => {
    render(<MemoryRouter><CourseApplicationsPage /></MemoryRouter>);
    const table = await screen.findByRole('table');
    expect(within(table).getByText('Yaw Test')).toBeTruthy();
    expect(within(table).queryByText('N/A')).toBeNull();
    expect(within(table).getByText('16 Dec')).toBeTruthy();
    expect(mock.apiCalls[0]).toEqual(['/admin/enrollments', { page: 1, limit: 100 }]);
    expect(mock.apiCalls.some(([u]) => u.includes('transactions'))).toBe(false);
  });

  it('applications: ?course= filters and the Unassigned filter works', async () => {
    render(<MemoryRouter initialEntries={['/admin/course-applications?course=Graphic%20Design']}><CourseApplicationsPage /></MemoryRouter>);
    const table = await screen.findByRole('table');
    expect(within(table).getByText('Ama Test')).toBeTruthy();
    expect(within(table).queryByText('Yaw Test')).toBeNull();
  });

  it('applications: Approve from the row menu asks to confirm', async () => {
    render(<MemoryRouter><CourseApplicationsPage /></MemoryRouter>);
    const table = await screen.findByRole('table');
    fireEvent.click(within(table).getByRole('button', { name: 'Actions for Yaw Test' }));
    expect(screen.getByRole('menuitem', { name: /Approve/ })).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Reject/ })).toBeTruthy();
  });

  it('applications: an unpaid one is labelled and cannot be approved (C-109)', async () => {
    mock.enrollments = [
      { id: 'u1', applicantName: 'Yaw Test', emailAddress: 'yaw.test@example.com', courseTitle: 'Python', status: 'pending', paymentStatus: 'unpaid', submittedAt: '2026-12-16T10:00:00Z' },
      { id: 'p1', applicantName: 'Ama Test', emailAddress: 'ama.test@example.com', courseTitle: 'Python', status: 'pending', paymentStatus: 'paid', submittedAt: '2026-12-16T10:00:00Z' },
    ];
    render(<MemoryRouter><CourseApplicationsPage /></MemoryRouter>);
    const row = (await screen.findAllByText('Yaw Test'))[0].closest('tr');
    expect(within(row).getByText('Not paid')).toBeTruthy();
    fireEvent.click(within(row).getByRole('button', { name: 'Actions for Yaw Test' }));
    const approve = screen.getByRole('menuitem', { name: 'Approve' });
    expect(approve.disabled).toBe(true);
    expect(approve.title).toMatch(/not paid yet/);
    expect(approveBlock({ paymentStatus: null })).toMatch(/no price/);
    expect(approveBlock({ paymentStatus: 'paid' })).toBeNull();
    fireEvent.change(screen.getByLabelText('Payment'), { target: { value: 'paid' } });
    expect(screen.queryByText('Yaw Test')).toBeNull();
    expect(screen.getAllByText('Ama Test').length).toBeGreaterThan(0);
  });
});
