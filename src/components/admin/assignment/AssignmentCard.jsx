import React, { useCallback, useEffect, useState } from 'react';
import useAdminAccess from '../../../hooks/useAdminAccess';
import assignmentService from '../../../services/assignmentService';
import jobsService from '../../../services/jobsService';
import trainingApplicationService from '../../../services/trainingApplicationService';
import AssigneeSelect from './AssigneeSelect';
import AssignedTo from './AssignedTo';

const loaders = {
  job: (id) => jobsService.getApplication(id),
  course: (id) => trainingApplicationService.getApplication(id),
};

/**
 * Detail-page card, super admin only: who this record is assigned to, who assigned it and when,
 * and a control to change it. Admins never see it (they only reach records assigned to them).
 */
const AssignmentCard = ({ kind, recordId }) => {
  const { isSuper } = useAdminAccess();
  const [rec, setRec] = useState(null);
  const [choice, setChoice] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      setRec(await loaders[kind](recordId));
    } catch {
      setRec(null);
    }
  }, [kind, recordId]);

  useEffect(() => {
    if (isSuper) load();
  }, [isSuper, load]);

  if (!isSuper || !rec) return null;

  const save = async () => {
    if (!choice) return;
    setBusy(true);
    setMessage(null);
    try {
      await assignmentService.assignOne(kind, recordId, choice === '__clear__' ? null : choice);
      setChoice('');
      await load();
      setMessage({ text: 'Saved', error: false });
    } catch (err) {
      setMessage({ text: err?.response?.data?.error?.message || err?.response?.data?.message || 'Could not save the assignment', error: true });
    } finally {
      setBusy(false);
    }
  };

  const when = rec.assignedAt ? new Date(rec.assignedAt).toLocaleString() : null;

  return (
    <section aria-label="Assignment" className="bg-white rounded-3xl p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <h3 className="text-[15px] font-semibold text-gray-900 mb-3">Assigned to</h3>
      <div className="flex flex-wrap items-center gap-4">
        <AssignedTo name={rec.assignedToName} avatar={rec.assignedToAvatar} size={28} />
        {rec.assignedToName && rec.assignedByName && when && (
          <span className="text-xs text-gray-500">
            by {rec.assignedByName} on {when}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-4">
        <AssigneeSelect kind={kind} value={choice} onChange={setChoice} allowClear disabled={busy} placeholder="Change assignment..." />
        <button type="button" onClick={save} disabled={!choice || busy} className="rounded-full bg-[#004fa2] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 disabled:opacity-50">
          {busy ? 'Saving…' : 'Save'}
        </button>
        {message && (
          <span role="status" className={`text-sm ${message.error ? 'text-red-600' : 'text-green-600'}`}>
            {message.text}
          </span>
        )}
      </div>
    </section>
  );
};

export default AssignmentCard;
