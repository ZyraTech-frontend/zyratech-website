/** Super admin: reset an admin's two-factor sign-in when the phone and the recovery codes are lost (C-100). */
import React, { useState } from 'react';
import { ShieldAlert, ShieldOff } from 'lucide-react';
import { userService } from '../../../services/userService';
import { Button, Dialog } from '../../../components/admin/ui/AdminKit';

const ResetTwoFactorDialog = ({ admin, onClose, onDone }) => {
  const [reason, setReason] = useState('');
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await userService.resetTwoFactor(admin.id, reason.trim());
      onDone?.();
      onClose();
    } catch (err) {
      setError(err?.userMessage || "Couldn't reset it. Try again.");
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} labelledBy="reset-2fa-title">
      <form onSubmit={submit} noValidate>
        <div className="space-y-5 p-6 sm:p-7">
          <div className="pr-10">
            <h2 id="reset-2fa-title" className="text-2xl font-medium text-gray-900">Reset two-factor sign-in</h2>
            <p className="mt-1 text-sm text-gray-500">{admin.name} · {admin.email}</p>
          </div>
          <p className="text-sm text-gray-600">
            Use this when they have lost their phone and their recovery codes. They are signed out everywhere, and set up a new
            phone the next time they sign in with their password.
          </p>
          <p className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800">
            <ShieldAlert size={18} className="shrink-0" aria-hidden="true" />
            Until they do, their password alone opens the account. Speak to them in person or on a call first; an email or message could be from someone else.
          </p>
          <div>
            <label htmlFor="reset-2fa-reason" className="text-sm font-medium text-gray-900">Reason</label>
            <input
              id="reset-2fa-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={300}
              placeholder="For example: phone stolen, confirmed by call"
              aria-describedby="reset-2fa-hint"
              className="mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20"
            />
            <p id="reset-2fa-hint" className="mt-1.5 text-xs text-gray-400">Kept in the activity log with your name.</p>
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-700">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#004fa2] focus:ring-[#004fa2]/30" />
            I have spoken to them and I&apos;m sure it&apos;s them
          </label>
          {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-5 sm:flex-row sm:justify-end">
          <Button onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" variant="danger" icon={ShieldOff} loading={busy} disabled={busy || !checked || reason.trim().length < 3}>Reset two-factor sign-in</Button>
        </div>
      </form>
    </Dialog>
  );
};

export default ResetTwoFactorDialog;
