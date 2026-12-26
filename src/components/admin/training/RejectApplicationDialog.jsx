/**
 * Reject a course application, with a real refund when the applicant has paid (C-103).
 * onConfirm(refund, reviewNotes) does the work and throws { userMessage } to keep the box open.
 */
import React, { useState } from 'react';
import { CreditCard, RotateCcw, XCircle } from 'lucide-react';
import { Button, Dialog } from '../ui/AdminKit';

const RejectApplicationDialog = ({ isOpen, onClose, onConfirm, paymentInfo, applicantName, canRefund = false }) => {
  const [reviewNotes, setReviewNotes] = useState('');
  const [busy, setBusy] = useState(null); // null | 'reject' | 'refund'
  const [error, setError] = useState('');

  const payment = paymentInfo?.hasPaid ? paymentInfo.payment : null;
  const amount = payment ? `${payment.currency} ${Number(payment.amount).toLocaleString('en-GH', { minimumFractionDigits: 2 })}` : '';
  const close = () => { if (!busy) { setError(''); onClose(); } };

  const submit = async (refund) => {
    setBusy(refund ? 'refund' : 'reject');
    setError('');
    try {
      await onConfirm(refund, reviewNotes.trim());
      setReviewNotes('');
      onClose();
    } catch (err) {
      setError(err?.userMessage || 'Could not reject this application. Please try again.');
    } finally {
      setBusy(null);
    }
  };
  const ready = !busy && !!reviewNotes.trim();

  return (
    <Dialog open={isOpen} onClose={close} labelledBy="reject-title">
      <div className="space-y-5 p-6 sm:p-7">
        <h2 id="reject-title" className="pr-10 text-2xl font-medium text-gray-900">Reject {applicantName}&apos;s application?</h2>

        {payment && (
          <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
            <CreditCard size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium">They have paid {amount}.</p>
              <p className="mt-1">Paid {new Date(payment.paidAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · {payment.reference}</p>
              <p className="mt-1">{canRefund
                ? 'You can refund them now through Paystack, or later from Payments.'
                : 'When you reject them, the payments team is told straight away so they can send the refund.'}</p>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="reject-reason" className="text-sm font-medium text-gray-900">Reason</label>
          <textarea
            id="reject-reason"
            rows={3}
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
            disabled={!!busy}
            maxLength={500}
            aria-describedby="reject-reason-hint"
            className="mt-2 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20"
          />
          <p id="reject-reason-hint" className="mt-1 text-xs text-gray-400">Kept with the application for your team. The applicant doesn&apos;t see it.</p>
        </div>
        {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-5 sm:flex-row sm:justify-end">
        <Button onClick={close} disabled={!!busy}>Cancel</Button>
        <Button variant={payment && canRefund ? 'secondary' : 'danger'} icon={XCircle} loading={busy === 'reject'} disabled={!ready} onClick={() => submit(false)}>
          {payment ? 'Reject without refund' : 'Reject'}
        </Button>
        {payment && canRefund && (
          <Button variant="danger" icon={RotateCcw} loading={busy === 'refund'} disabled={!ready} onClick={() => submit(true)}>Refund {amount} and reject</Button>
        )}
      </div>
    </Dialog>
  );
};

export default RejectApplicationDialog;
