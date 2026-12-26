/** HR decides that a rejected person's money is not returned (C-142). The reason is required and kept with the payment. */
import React, { useState } from 'react';
import { Ban } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { Button, Dialog } from '../ui/AdminKit';
import { formatGHS } from '../../../utils/dashboardOverview';
import { addNotification } from '../../../store/slices/uiSlice';
import { MONEY_CHANGED } from '../../../hooks/useMoneyAlerts';
import paymentService from '../../../services/paymentService';

const NoRefundDialog = ({ payment, onClose, onSaved }) => {
  const dispatch = useDispatch();
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await paymentService.declineRefund(payment.reference, reason.trim());
      dispatch(addNotification({ type: 'success', message: 'Saved: no refund for this payment' }));
      window.dispatchEvent(new CustomEvent(MONEY_CHANGED));
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err?.userMessage || "Couldn't save this. Please try again.");
      setSaving(false);
    }
  };

  return (
    <Dialog open onClose={saving ? () => {} : onClose} labelledBy="no-refund-title">
      <div className="p-6 sm:p-7">
        <span className="w-11 h-11 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center"><Ban size={20} aria-hidden="true" /></span>
        <h2 id="no-refund-title" className="mt-4 pr-10 text-lg font-semibold text-gray-900">Don&apos;t refund {formatGHS(payment.amount)}?</h2>
        <p className="mt-1 text-sm text-gray-500">
          {payment.studentName} was rejected and will not get this money back. Please email them yourself after this; the system doesn&apos;t. You can still refund them later.
        </p>
        <label className="mt-5 block">
          <span className="text-sm font-medium text-gray-700">Reason</span>
          <span className="text-xs text-gray-400"> · kept with the payment for your team</span>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            maxLength={300}
            className="mt-2 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15"
          />
        </label>
        {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <Button onClick={onClose} disabled={saving}>Cancel</Button>
          <Button variant="primary" icon={Ban} loading={saving} disabled={saving || !reason.trim()} onClick={save}>No refund</Button>
        </div>
      </div>
    </Dialog>
  );
};

export default NoRefundDialog;
