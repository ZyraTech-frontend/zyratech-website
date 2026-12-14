/**
 * Impact figure form (Admin) — Q-001
 * Fields match the backend ImpactMetric table: label, value, suffix, description, order.
 * Figures show on the home page and /impact, in order.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { DelayedSkeleton, ErrorState, SkeletonForm } from '../../../components/states';
import { addNotification } from '../../../store/slices/uiSlice';
import useAdminAccess from '../../../hooks/useAdminAccess';
import impactService from '../../../services/impactService';

const EMPTY = { label: '', value: '', suffix: '', description: '', order: 0 };
const input =
  'w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2]';

const ImpactMetricFormPage = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { can } = useAdminAccess();
  const canEdit = can('content');

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!isEditing) return;
    setLoading(true);
    setLoadError(null);
    try {
      const m = await impactService.getMetric(id);
      setForm({
        label: m?.label || '',
        value: m?.value ?? '',
        suffix: m?.suffix || '',
        description: m?.description || '',
        order: m?.order ?? 0,
      });
    } catch (err) {
      setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [id, isEditing]);

  useEffect(() => {
    load();
  }, [load]);

  const set = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: '' }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.label.trim()) next.label = 'Label is required';
    if (!String(form.value).trim()) next.value = 'Value is required';
    if (Object.keys(next).length) return setErrors(next);

    const payload = {
      label: form.label.trim(),
      value: String(form.value).trim(),
      suffix: form.suffix.trim() || undefined,
      description: form.description.trim() || undefined,
      order: Number.isFinite(Number(form.order)) ? Number(form.order) : 0,
    };
    setSaving(true);
    try {
      if (isEditing) await impactService.updateMetric(id, payload);
      else await impactService.createMetric(payload);
      dispatch(addNotification({ type: 'success', message: isEditing ? 'Figure updated' : 'Figure added' }));
      navigate('/admin/impact');
    } catch (err) {
      setErrors({ submit: err?.userMessage || 'Could not save the figure' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate('/admin/impact')} aria-label="Back to Impact" className="p-2 rounded-lg hover:bg-gray-100">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit figure' : 'Add figure'}</h1>
            <p className="text-sm text-gray-500">Shown on the home page and the Impact page, for example "500+ Students trained".</p>
          </div>
        </div>

        {loading ? (
          <DelayedSkeleton>
            <SkeletonForm />
          </DelayedSkeleton>
        ) : loadError ? (
          <ErrorState error={loadError} onRetry={load} />
        ) : (
          <form onSubmit={submit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
            {errors.submit && <p role="alert" className="text-sm text-red-600">{errors.submit}</p>}

            <div>
              <label htmlFor="label" className="block text-sm font-semibold text-gray-900 mb-2">
                Label <span className="text-red-500">*</span>
              </label>
              <input id="label" name="label" value={form.label} onChange={set} placeholder="e.g. Students trained" className={input} />
              {errors.label && <p className="text-xs text-red-600 mt-1">{errors.label}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="value" className="block text-sm font-semibold text-gray-900 mb-2">
                  Value <span className="text-red-500">*</span>
                </label>
                <input id="value" name="value" value={form.value} onChange={set} placeholder="e.g. 500" className={input} />
                <p className="text-xs text-gray-500 mt-1">A number counts up on the page; text is shown as it is.</p>
                {errors.value && <p className="text-xs text-red-600 mt-1">{errors.value}</p>}
              </div>
              <div>
                <label htmlFor="suffix" className="block text-sm font-semibold text-gray-900 mb-2">Suffix</label>
                <input id="suffix" name="suffix" value={form.suffix} onChange={set} placeholder="e.g. +" className={input} />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-900 mb-2">Description</label>
              <textarea id="description" name="description" rows={3} value={form.description} onChange={set} className={input} placeholder="Optional, for staff" />
            </div>

            <div className="w-40">
              <label htmlFor="order" className="block text-sm font-semibold text-gray-900 mb-2">Position</label>
              <input id="order" name="order" type="number" min="0" value={form.order} onChange={set} className={input} />
              <p className="text-xs text-gray-500 mt-1">0 shows first. You can also reorder on the list.</p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => navigate('/admin/impact')} className="px-4 py-2 rounded-lg border border-gray-200 text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !canEdit}
                title={canEdit ? undefined : 'Needs the Content permission'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#004fa2] text-white text-sm font-medium disabled:opacity-50"
              >
                <Save size={16} /> {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
};

export default ImpactMetricFormPage;
