import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';

const state = { isSuper: true };
vi.mock('../../../hooks/useAdminAccess', () => ({ default: () => ({ isSuper: state.isSuper }) }));

const getAssignees = vi.fn();
const assignOne = vi.fn();
const assignMany = vi.fn();
vi.mock('../../../services/assignmentService', () => ({
  default: { getAssignees: (...a) => getAssignees(...a), assignOne: (...a) => assignOne(...a), assignMany: (...a) => assignMany(...a) },
}));
const getJobApplication = vi.fn();
vi.mock('../../../services/jobsService', () => ({ default: { getApplication: (...a) => getJobApplication(...a) } }));
vi.mock('../../../services/trainingApplicationService', () => ({ default: { getApplication: vi.fn() } }));

import AssignmentCard from './AssignmentCard';
import BulkAssignBar from './BulkAssignBar';

const people = [{ id: 'u_a', name: 'Yaw Test', email: 'yaw.test@example.com', avatar: null, department: 'CAO' }];

beforeEach(() => {
  vi.clearAllMocks();
  state.isSuper = true;
  getAssignees.mockResolvedValue(people);
  getJobApplication.mockResolvedValue({ id: 'r1', assignedToId: null, assignedToName: null });
  assignOne.mockResolvedValue({ updated: 1 });
  assignMany.mockResolvedValue({ updated: 2 });
});

describe('AssignmentCard', () => {
  it('shows nothing and asks for nothing for a regular admin', () => {
    state.isSuper = false;
    const { container } = render(<AssignmentCard kind="job" recordId="r1" />);
    expect(container.firstChild).toBeNull();
    expect(getJobApplication).not.toHaveBeenCalled();
  });

  it('lets a super admin assign an unassigned record', async () => {
    render(<AssignmentCard kind="job" recordId="r1" />);
    expect(await screen.findByText('Unassigned')).toBeTruthy();
    await screen.findByRole('option', { name: /Yaw Test/ });
    fireEvent.change(screen.getByLabelText('Assign to'), { target: { value: 'u_a' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(assignOne).toHaveBeenCalledWith('job', 'r1', 'u_a'));
  });
});

describe('BulkAssignBar', () => {
  it('is hidden until something is ticked', () => {
    const { container } = render(<BulkAssignBar kind="course" selectedIds={[]} onClear={() => {}} />);
    expect(container.firstChild).toBeNull();
  });

  it('assigns all ticked records at once', async () => {
    const onDone = vi.fn();
    render(<BulkAssignBar kind="course" selectedIds={['r1', 'r2']} onClear={() => {}} onDone={onDone} />);
    expect(screen.getByText('2 selected')).toBeTruthy();
    await screen.findByRole('option', { name: /Yaw Test/ });
    fireEvent.change(screen.getByLabelText('Assign to'), { target: { value: 'u_a' } });
    fireEvent.click(screen.getByRole('button', { name: 'Assign selected' }));
    await waitFor(() => expect(assignMany).toHaveBeenCalledWith('course', ['r1', 'r2'], 'u_a'));
    await waitFor(() => expect(onDone).toHaveBeenCalledWith('2 record(s) assigned', false));
  });
});
