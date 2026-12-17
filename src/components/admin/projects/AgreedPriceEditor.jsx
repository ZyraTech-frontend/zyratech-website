import React, { useState } from 'react';
import projectRequestService from '../../../services/projectRequestService';

// The price agreed with the client (C-060). The online deposit is 60% of it plus the processing fee.
// The API refuses changes once a payment for the project is complete.
const ghs = (n) => `GHS ${Number(n).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const AgreedPriceEditor = ({ request, onSaved }) => {
  const [value, setValue] = useState(request.agreedPrice != null ? String(request.agreedPrice) : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  const amount = Number(value);
  const valid = value === '' || (Number.isFinite(amount) && amount > 0 && /^\d+(\.\d{1,2})?$/.test(value.trim()));
  const deposit = valid && value !== '' ? Math.round(amount * 0.6 * 100) / 100 : null;

  const save = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const updated = await projectRequestService.setAgreedPrice(request.id, value === '' ? null : amount);
      setSaved(true);
      onSaved?.(updated);
    } catch (err) {
      setError(err?.response?.data?.message || err?.userMessage || 'Could not save the price. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 p-4">
      <label htmlFor="agreed-price" className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Agreed price (GHS)</label>
      <div className="mt-2 flex gap-2">
        <input
          id="agreed-price"
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => { setValue(e.target.value); setSaved(false); }}
          placeholder="e.g. 8000"
          className={`flex-1 px-3 py-2 border rounded-lg text-sm ${valid ? 'border-gray-200' : 'border-red-300 bg-red-50'}`}
        />
        <button
          type="button"
          onClick={save}
          disabled={!valid || saving}
          className="px-4 py-2 rounded-lg bg-[#004fa2] text-white text-sm font-semibold disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
      <p className="mt-2 text-xs text-gray-500">
        {deposit !== null
          ? `The client pays a deposit of ${ghs(deposit)} (60%) plus a 1.5% + GHS 0.50 processing fee.`
          : 'Until a price is set, the deposit uses the single budget amount the client chose; a budget range cannot be paid online.'}
      </p>
      {!valid && <p className="mt-1 text-xs text-red-600">Enter an amount in GHS, with at most 2 decimal places.</p>}
      {saved && <p className="mt-1 text-xs text-green-700" role="status">Saved.</p>}
      {error && <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>}
    </div>
  );
};

export default AgreedPriceEditor;
