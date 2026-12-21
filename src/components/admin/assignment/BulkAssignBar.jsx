import React, { useState } from 'react';
import AssigneeSelect from './AssigneeSelect';
import assignmentService from '../../../services/assignmentService';

/**
 * Super admin only. Shown when records are ticked: pick a person, assign all ticked records.
 * onDone(message, isError) lets the page show its own notice and reload.
 */
const BulkAssignBar = ({ kind, selectedIds, onClear, onDone }) => {
  const [assignee, setAssignee] = useState('');
  const [busy, setBusy] = useState(false);
  if (!selectedIds || selectedIds.length === 0) return null;

  const run = async () => {
    if (!assignee) return;
    setBusy(true);
    try {
      const target = assignee === '__clear__' ? null : assignee;
      const res = await assignmentService.assignMany(kind, selectedIds, target);
      onDone?.(`${res?.updated ?? selectedIds.length} record(s) ${target ? 'assigned' : 'cleared'}`, false);
      setAssignee('');
    } catch (err) {
      onDone?.(err?.response?.data?.error?.message || err?.response?.data?.message || 'Could not assign the selected records', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="region" aria-label="Assign selected" className="flex flex-wrap items-center gap-3 px-4 py-3 bg-blue-50 border border-blue-100 rounded-lg">
      <span className="text-sm font-medium text-blue-900">{selectedIds.length} selected</span>
      <AssigneeSelect kind={kind} value={assignee} onChange={setAssignee} allowClear disabled={busy} placeholder="Assign to..." />
      <button type="button" onClick={run} disabled={!assignee || busy} className="px-3 py-2 rounded-lg bg-[#004fa2] text-white text-sm font-medium disabled:opacity-50">
        {busy ? 'Assigning...' : 'Assign selected'}
      </button>
      <button type="button" onClick={onClear} disabled={busy} className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900">
        Clear selection
      </button>
    </div>
  );
};

export default BulkAssignBar;
