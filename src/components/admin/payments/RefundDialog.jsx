/** Asks for the refund reason. Used by the Payments list and the payment page (C-075, C-141). */
import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, Dialog } from '../ui/AdminKit';
import { formatGHS } from '../../../utils/dashboardOverview';

const RefundDialog = ({ payment, saving, onCancel, onConfirm }) => {
  const [reason, setReason] = useState('');
  return (
    <Dialog open={!!payment} onClose={saving ? () => {} : onCancel} labelledBy="refund-title">
      {payment && (
        <div className="p-6 sm:p-7">
          <span className="w-11 h-11 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center"><RotateCcw size={20} aria-hidden="true" /></span>
          <h2 id="refund-title" className="mt-4 text-lg font-semibold text-gray-900">Refund {formatGHS(payment.amount)}?</h2>
          <p className="mt-1 text-sm text-gray-500">
            To {payment.studentName} for {(payment.courseTitle || payment.projectTitle || 'this payment')}. Paystack sends the money back to the card or wallet they paid with; this can't be undone.
          </p>
          <label className="mt-5 block">
            <span className="text-sm font-medium text-gray-700">Reason</span>
            <span className="text-xs text-gray-400"> · shown in the payment history</span>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="e.g. Course cancelled"
              className="mt-2 w-full resize-none rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2]/40 focus:ring-2 focus:ring-[#004fa2]/15"
            />
          </label>
          <div className="mt-5 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
            <Button onClick={onCancel} disabled={saving}>Cancel</Button>
            <Button variant="danger" icon={RotateCcw} loading={saving} disabled={saving} onClick={() => onConfirm(reason.trim())}>
              {saving ? 'Refunding…' : 'Refund payment'}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
};

export default RefundDialog;
