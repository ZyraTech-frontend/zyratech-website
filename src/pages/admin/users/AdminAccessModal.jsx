/**
 * AdminAccessModal - see and change what one admin can open (D-023, C-041 phase 4).
 * Shows every permission key with what it opens, the sections the admin will see, and asks for a
 * reason before saving. The server records who changed what and why in the activity log.
 */
import React, { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { X, Check, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { userService } from '../../../services/userService';
import { addNotification } from '../../../store/slices/uiSlice';
import { PERMISSION_CATALOG, ROLE_PRESETS, sectionsFor } from '../../../utils/adminAccess';
import { describeError } from '../../../components/states';

const GROUPS = ['Media', 'Software', 'Software / CAO', 'Training', 'CAO'];

const AdminAccessModal = ({ admin, onClose, onSaved }) => {
  const dispatch = useDispatch();
  const original = useMemo(
    () => (Array.isArray(admin.permissions) ? admin.permissions.filter((k) => PERMISSION_CATALOG.some((p) => p.key === k)) : []),
    [admin]
  );
  const unknownKeys = (Array.isArray(admin.permissions) ? admin.permissions : []).filter((k) => !PERMISSION_CATALOG.some((p) => p.key === k));
  const [selected, setSelected] = useState(original);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const added = selected.filter((k) => !original.includes(k));
  const removed = original.filter((k) => !selected.includes(k));
  const changed = added.length > 0 || removed.length > 0 || unknownKeys.length > 0;
  const label = (k) => PERMISSION_CATALOG.find((p) => p.key === k)?.label || k;
  const applyPreset = (preset) => setSelected(preset.keys.filter((k) => PERMISSION_CATALOG.some((p) => p.key === k)));
  const toggle = (k) => setSelected((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k]));

  const save = async () => {
    if (reason.trim().length < 3) {
      setError('Give a short reason. It is kept in the activity log.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await userService.updatePermissions(admin.id, selected, reason.trim());
      dispatch(addNotification({ type: 'success', message: `Access updated for ${admin.name}` }));
      onSaved && onSaved();
      onClose();
    } catch (err) {
      const d = describeError(err);
      setError(`${d.message} (${d.code})`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label={`Access for ${admin.name}`}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between p-5 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><ShieldCheck size={18} className="text-[#004fa2]" /> Access for {admin.name}</h2>
            <p className="text-xs text-gray-500 mt-0.5">{admin.department || 'No department'} · switch on only what this person needs</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-gray-100 text-gray-400" aria-label="Close"><X size={16} /></button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">Start from a preset</p>
            <div className="flex flex-wrap gap-2">
              {ROLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  title={`Sets the switches below to: ${sectionsFor(preset.keys).join(', ')}`}
                  className="px-3 py-1.5 text-xs font-semibold rounded-full border border-gray-200 hover:bg-blue-50 hover:border-[#004fa2] text-gray-700"
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1.5">A preset replaces the switches below. You can still change them before saving.</p>
          </div>

          {GROUPS.map((group) => {
            const items = PERMISSION_CATALOG.filter((p) => p.department === group);
            if (!items.length) return null;
            return (
              <div key={group}>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">{group}</p>
                <div className="space-y-1.5">
                  {items.map((p) => {
                    const on = selected.includes(p.key);
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => toggle(p.key)}
                        aria-pressed={on}
                        className={`w-full text-left flex items-start gap-3 px-3 py-2 rounded-lg border transition-all ${on ? 'border-[#004fa2] bg-blue-50/60' : 'border-gray-200 hover:bg-gray-50'}`}
                      >
                        <span className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 ${on ? 'bg-[#004fa2] text-white' : 'border border-gray-300'}`}>
                          {on && <Check size={11} strokeWidth={3} />}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-gray-900">{p.label}</span>
                          <span className="block text-xs text-gray-500">{p.opens}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {unknownKeys.length > 0 && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
              This admin has old keys the server does not use: <strong>{unknownKeys.join(', ')}</strong>. They are removed when you save.
            </div>
          )}

          <div className="p-3 rounded-lg bg-gray-50 border border-gray-200">
            <p className="text-xs font-semibold text-gray-700 mb-1">After saving, this admin can open:</p>
            <p className="text-sm text-gray-900">{selected.length ? sectionsFor(selected).join(', ') : 'Only the dashboard and their own profile'}</p>
            {changed && (
              <p className="text-xs text-gray-500 mt-2">
                {added.length > 0 && <>Adding: <strong>{added.map(label).join(', ')}</strong>. </>}
                {removed.length > 0 && <>Removing: <strong>{removed.map(label).join(', ')}</strong>.</>}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="access-reason" className="block text-xs font-semibold text-gray-700 mb-1">Reason for the change (required)</label>
            <textarea
              id="access-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={2}
              placeholder="e.g. Moved to the Training team"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#004fa2]/30"
            />
          </div>

          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-red-600 text-xs flex items-center gap-2" role="alert">
              <AlertCircle size={14} className="shrink-0" /><span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 p-5 border-t border-gray-100">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50">Cancel</button>
          <button
            onClick={save}
            disabled={saving || !changed}
            className="px-4 py-2 text-sm rounded-lg bg-[#004fa2] text-white font-semibold disabled:opacity-50 flex items-center gap-2"
          >
            {saving && <Loader2 size={14} className="animate-spin" />} Save access
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminAccessModal;
