/**
 * KYC review (Q-012): a super admin opens the ID an administrator uploaded and approves or rejects it.
 * The document link is private and expires after 15 minutes, so it is fetched fresh each time.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Check, ExternalLink, FileText, IdCard, RefreshCw, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { userService } from '../../../services/userService';
import { Button, Dialog, Field } from '../../../components/admin/ui/AdminKit';

const dateText = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Unknown');
const isPdf = (link) => { try { return /\.pdf$/i.test(new URL(link).pathname); } catch { return false; } };

const STATUS_NOTE = {
  pending: { tone: 'bg-amber-50 text-amber-800', icon: ShieldAlert, text: 'Waiting for a decision.' },
  verified: { tone: 'bg-emerald-50 text-emerald-800', icon: ShieldCheck, text: 'This ID has been verified.' },
  rejected: { tone: 'bg-red-50 text-red-700', icon: ShieldAlert, text: 'This ID was rejected. They can upload a new one.' },
};

const KycReviewDialog = ({ admin, onClose, onDone }) => {
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const [mode, setMode] = useState(null); // null | 'reject'
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const load = useCallback(async () => {
    setState({ loading: true, error: null, data: null });
    setImgFailed(false);
    try {
      const data = await userService.getKyc(admin.id);
      setState({ loading: false, error: null, data });
    } catch (err) {
      setState({ loading: false, error: err?.response?.data?.message || "Couldn't load the ID document", data: null });
    }
  }, [admin.id]);

  useEffect(() => { load(); }, [load]);

  const decide = async (decision) => {
    if (decision === 'rejected' && !reason.trim()) {
      setReasonError('Say why, so they know what to send again');
      return;
    }
    setBusy(true);
    setSaveError('');
    try {
      await userService.reviewKyc(admin.id, decision, decision === 'rejected' ? reason.trim() : undefined);
      onDone?.(decision);
      onClose();
    } catch (err) {
      setSaveError(err?.response?.data?.message || "Couldn't save the decision. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const data = state.data;
  const doc = data?.document;
  const note = data && STATUS_NOTE[data.kycStatus];

  return (
    <Dialog open onClose={onClose} labelledBy="kyc-review-title" size="lg">
      <div className="p-6 sm:p-7">
        <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Identity check</p>
        <h2 id="kyc-review-title" className="mt-1 text-2xl font-medium text-gray-900 pr-10">{admin.name}</h2>
        <p className="text-sm text-gray-500">{admin.email}</p>

        {state.loading && (
          <div className="mt-6 grid gap-4 sm:grid-cols-[1.4fr_1fr]" aria-busy="true">
            <div className="h-72 rounded-3xl bg-gray-100 animate-pulse" />
            <div className="space-y-3"><div className="h-5 rounded bg-gray-100 animate-pulse" /><div className="h-5 w-2/3 rounded bg-gray-100 animate-pulse" /></div>
          </div>
        )}

        {state.error && (
          <div role="alert" className="mt-6 rounded-3xl bg-red-50 p-6 text-sm text-red-700">
            <p>{state.error}</p>
            <Button className="mt-3" icon={RefreshCw} onClick={load}>Try again</Button>
          </div>
        )}

        {data && !doc && (
          <div className="mt-6 rounded-3xl bg-gray-50 p-8 text-center">
            <IdCard className="mx-auto text-gray-300" size={36} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">No ID uploaded yet</p>
            <p className="mt-1 text-sm text-gray-500">They're asked for it the first time they sign in.</p>
          </div>
        )}

        {doc && (
          <div className="mt-6 grid gap-5 sm:grid-cols-[1.4fr_1fr]">
            <div className="rounded-3xl bg-gray-50 p-3">
              {!doc.link ? (
                <div className="flex h-72 flex-col items-center justify-center text-center text-sm text-gray-500">
                  <FileText size={32} className="text-gray-300" aria-hidden="true" />
                  <p className="mt-2">The file couldn't be opened.</p>
                  <Button className="mt-3" icon={RefreshCw} onClick={load}>Try again</Button>
                </div>
              ) : isPdf(doc.link) || imgFailed ? (
                <div className="flex h-72 flex-col items-center justify-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#004fa2]"><FileText size={26} aria-hidden="true" /></span>
                  <p className="mt-3 text-sm font-medium text-gray-900">{doc.label}</p>
                  <a href={doc.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#004fa2] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90">
                    <ExternalLink size={15} aria-hidden="true" /> Open document
                  </a>
                </div>
              ) : (
                <a href={doc.link} target="_blank" rel="noopener noreferrer" className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30" aria-label={`Open ${doc.label} in a new tab`}>
                  <img src={doc.link} alt={`${doc.label} uploaded by ${admin.name}`} onError={() => setImgFailed(true)} className="max-h-[420px] w-full rounded-2xl bg-white object-contain" />
                </a>
              )}
              <p className="mt-2 px-1 text-xs text-gray-400">The link works for 15 minutes. Reopen this window if it stops.</p>
            </div>

            <div className="space-y-5">
              <Field icon={IdCard} label="Document">{doc.label}</Field>
              <Field icon={CalendarDays} label="Uploaded">{dateText(data.updatedAt || data.submittedAt)}</Field>
              {note && (
                <p className={`flex gap-2.5 rounded-2xl p-4 text-sm ${note.tone}`}>
                  <note.icon size={18} className="shrink-0" aria-hidden="true" />
                  <span>
                    {note.text}
                    {data.reviewNotes && <span className="mt-1 block opacity-80">Note: {data.reviewNotes}</span>}
                  </span>
                </p>
              )}

              {mode === 'reject' && (
                <div>
                  <label htmlFor="kyc-reason" className="text-sm font-medium text-gray-900">Why are you rejecting it?</label>
                  <textarea
                    id="kyc-reason"
                    rows={3}
                    maxLength={500}
                    value={reason}
                    onChange={(e) => { setReason(e.target.value); setReasonError(''); }}
                    placeholder="For example: the photo is blurry, please upload a clearer one"
                    aria-invalid={!!reasonError}
                    aria-describedby={reasonError ? 'kyc-reason-error' : undefined}
                    className="mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20"
                  />
                  {reasonError && <p id="kyc-reason-error" className="mt-1 text-xs text-red-600">{reasonError}</p>}
                </div>
              )}
            </div>
          </div>
        )}

        {saveError && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{saveError}</p>}
      </div>

      {doc && (
        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-5 sm:flex-row sm:justify-end">
          {mode === 'reject' ? (
            <>
              <Button key="back" onClick={() => { setMode(null); setReasonError(''); }} disabled={busy}>Back</Button>
              <Button key="confirm-reject" variant="danger" icon={X} loading={busy} disabled={busy} onClick={() => decide('rejected')}>Reject ID</Button>
            </>
          ) : (
            <>
              {data.kycStatus !== 'rejected' && <Button key="reject" variant="danger" icon={X} onClick={() => setMode('reject')} disabled={busy}>Reject</Button>}
              {data.kycStatus !== 'verified' && <Button key="approve" variant="primary" icon={Check} loading={busy} onClick={() => decide('verified')} disabled={busy || !doc.link}>Approve ID</Button>}
            </>
          )}
        </div>
      )}
    </Dialog>
  );
};

export default KycReviewDialog;
