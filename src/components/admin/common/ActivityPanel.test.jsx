import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

const state = { isSuper: true };
vi.mock('../../../hooks/useAdminAccess', () => ({ default: () => ({ isSuper: state.isSuper }) }));
const getRecordHistory = vi.fn();
vi.mock('../../../services/activityLogService', () => ({ default: { getRecordHistory: (...a) => getRecordHistory(...a) } }));

import ActivityPanel from './ActivityPanel';

const entry = (over = {}) => ({
  id: 'l1',
  action: 'CREATE_COURSE',
  createdAt: '2026-12-13T08:00:00.000Z',
  user: { name: 'Yaw Test', avatar: null, department: 'Training' },
  ...over,
});

describe('ActivityPanel', () => {
  beforeEach(() => {
    state.isSuper = true;
    getRecordHistory.mockReset();
  });

  it('shows who created and last edited the record', async () => {
    getRecordHistory.mockResolvedValue({
      created: entry(),
      lastEdited: entry({ id: 'l2', action: 'UPDATE_COURSE', user: { name: 'Ama Test', department: 'Training' } }),
      entries: [entry(), entry({ id: 'l2', action: 'UPDATE_COURSE' })],
    });
    render(<ActivityPanel entity="TrainingCourse" entityId="c1" />);
    await waitFor(() => expect(screen.getByText('Yaw Test')).toBeInTheDocument());
    expect(screen.getByText('Ama Test')).toBeInTheDocument();
    expect(getRecordHistory).toHaveBeenCalledWith('TrainingCourse', 'c1');
  });

  it('says "before tracking began" for old records', async () => {
    getRecordHistory.mockResolvedValue({ created: null, lastEdited: null, entries: [] });
    render(<ActivityPanel entity="TrainingCourse" entityId="c1" />);
    await waitFor(() => expect(screen.getByText('Created before tracking began')).toBeInTheDocument());
    expect(screen.getByText('No recorded changes yet.')).toBeInTheDocument();
  });

  it('shows an error with Try again when the request fails', async () => {
    getRecordHistory.mockRejectedValue(new Error('boom'));
    render(<ActivityPanel entity="TrainingCourse" entityId="c1" />);
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(screen.getByText('Try again')).toBeInTheDocument();
  });

  it('renders nothing and makes no request for non super admins', () => {
    state.isSuper = false;
    const { container } = render(<ActivityPanel entity="TrainingCourse" entityId="c1" />);
    expect(container).toBeEmptyDOMElement();
    expect(getRecordHistory).not.toHaveBeenCalled();
  });
});
