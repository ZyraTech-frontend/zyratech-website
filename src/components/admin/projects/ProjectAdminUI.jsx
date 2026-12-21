/**
 * Project screen pieces (C-072). Generic parts live in ../ui/AdminKit and are re-exported here.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Building2, Check, Loader2, X } from 'lucide-react';
import { Pill } from '../ui/AdminKit';
import { PACKAGE, PROJECT_STATUS, REQUEST_STATUS } from './projectAdminConfig';

export { Pill, Avatar, Tabs, SearchInput, Select, ActionsMenu } from '../ui/AdminKit';

export const RequestStatusPill = ({ status }) => <Pill config={REQUEST_STATUS[status] || REQUEST_STATUS.pending} />;
export const ProjectStatusPill = ({ status, className }) => (
  <Pill config={PROJECT_STATUS[status] || PROJECT_STATUS.draft} className={className} />
);

export const PackagePill = ({ packageType }) => {
  const p = PACKAGE[packageType] || { label: packageType || 'Unknown', icon: Building2 };
  const Icon = p.icon;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-2.5 py-1 text-xs text-gray-700 whitespace-nowrap">
      <Icon size={13} className="text-gray-400" aria-hidden="true" />
      {p.label}
    </span>
  );
};

export const ReviewDialog = ({ request, decision, saving, onCancel, onConfirm }) => {
  const [notes, setNotes] = useState('');
  const cancelRef = useRef(null);
  const approve = decision === 'approved';

  useEffect(() => { cancelRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !saving) onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel, saving]);

  if (!request) return null;
  const Icon = approve ? Check : X;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-gray-900/40 p-0 sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) onCancel(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="review-title" className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <span className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center ${approve ? 'bg-[#004fa2]/10 text-[#004fa2]' : 'bg-red-50 text-red-600'}`}>
            <Icon size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="review-title" className="text-lg font-semibold text-gray-900">{approve ? 'Approve this request?' : 'Reject this request?'}</h2>
            <p className="mt-1 text-sm text-gray-500">
              <span className="font-medium text-gray-700">{request.projectTitle}</span> from {request.fullName}
            </p>
          </div>
        </div>

        <label className="mt-6 block">
          <span className="text-sm font-medium text-gray-700">{approve ? 'Note for the team' : 'Reason'}</span>
          <span className="text-xs text-gray-400"> · {approve ? 'optional' : 'recommended'}</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder={approve ? 'Anything the team should know…' : 'Why is this request being rejected?'}
            className="mt-2 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15"
          />
          <span className="block text-right text-xs text-gray-400">{notes.length}/500</span>
        </label>

        <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="rounded-full border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(notes)}
            disabled={saving}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 disabled:opacity-70 ${
              approve ? 'bg-[#004fa2] hover:bg-[#003f82]' : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {saving ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Icon size={15} aria-hidden="true" />}
            {saving ? 'Saving…' : approve ? 'Approve request' : 'Reject request'}
          </button>
        </div>
      </div>
    </div>
  );
};
