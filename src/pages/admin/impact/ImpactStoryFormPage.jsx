/**
 * Success story form (Admin) — Q-001
 * Fields match the backend ImpactStory table: title, description, personName, personRole,
 * imageUrl, status. Published stories show on /impact.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { DelayedSkeleton, ErrorState, SkeletonForm } from '../../../components/states';
import { addNotification } from '../../../store/slices/uiSlice';
import useAdminAccess from '../../../hooks/useAdminAccess';
import impactService, { STORY_STATUSES } from '../../../services/impactService';

const EMPTY = { title: '', description: '', personName: '', personRole: '', imageUrl: '', status: 'draft' };
const input =
  'w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#004fa2]/20 focus:border-[#004fa2]';
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const ImpactStoryFormPage = () => {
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
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    if (!isEditing) return;
    setLoading(true);
    setLoadError(null);
    try {
      const s = await impactService.getStory(id);
      setForm({
        title: s?.title || '',
        description: s?.description || '',
        personName: s?.personName || '',
        personRole: s?.personRole || '',
        imageUrl: s?.imageUrl || '',
        status: s?.status === 'published' ? 'published' : 'draft',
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

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return setErrors((x) => ({ ...x, imageUrl: 'Use a PNG, JPG or WebP image' }));
    if (file.size > MAX_IMAGE_BYTES) return setErrors((x) => ({ ...x, imageUrl: 'The image must be under 10 MB' }));
    setUploading(true);
    try {
      const url = await impactService.uploadImage(file);
      if (!url) throw new Error('No address returned');
      setForm((f) => ({ ...f, imageUrl: url }));
      setErrors((x) => ({ ...x, imageUrl: '' }));
    } catch (err) {
      setErrors((x) => ({ ...x, imageUrl: err?.userMessage || 'Could not upload the image' }));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.description.trim()) next.description = 'The story is required';
    if (Object.keys(next).length) return setErrors(next);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      personName: form.personName.trim() || undefined,
      personRole: form.personRole.trim() || undefined,
      imageUrl: form.imageUrl || undefined,
      status: form.status,
    };
    setSaving(true);
    try {
      if (isEditing) await impactService.updateStory(id, payload);
      else await impactService.createStory(payload);
      dispatch(addNotification({ type: 'success', message: isEditing ? 'Story updated' : 'Story added' }));
      navigate('/admin/impact');
    } catch (err) {
      setErrors({ submit: err?.userMessage || 'Could not save the story' });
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
            <h1 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit story' : 'Add story'}</h1>
            <p className="text-sm text-gray-500">Published stories appear on the Impact page.</p>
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
              <label htmlFor="title" className="block text-sm font-semibold text-gray-900 mb-2">
                Title <span className="text-red-500">*</span>
              </label>
              <input id="title" name="title" value={form.title} onChange={set} placeholder="e.g. From intern to lead developer" className={input} />
              {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-900 mb-2">
                Story or quote <span className="text-red-500">*</span>
              </label>
              <textarea id="description" name="description" rows={6} value={form.description} onChange={set} className={input} />
              {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="personName" className="block text-sm font-semibold text-gray-900 mb-2">Person's name</label>
                <input id="personName" name="personName" value={form.personName} onChange={set} className={input} />
              </div>
              <div>
                <label htmlFor="personRole" className="block text-sm font-semibold text-gray-900 mb-2">Role or organisation</label>
                <input id="personRole" name="personRole" value={form.personRole} onChange={set} placeholder="e.g. Software Engineer, Acme Ltd" className={input} />
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-gray-900 mb-2">Photo</span>
              <div className="flex items-center gap-4">
                {form.imageUrl ? (
                  <img src={form.imageUrl} alt="Story photo" className="w-16 h-16 rounded-full object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gray-100" />
                )}
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm cursor-pointer hover:bg-gray-50">
                  <Upload size={16} /> {uploading ? 'Uploading...' : form.imageUrl ? 'Replace photo' : 'Upload photo'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pickImage} disabled={uploading || !canEdit} className="sr-only" aria-label="Upload photo" />
                </label>
                {form.imageUrl && (
                  <button type="button" onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))} className="text-sm text-gray-500 hover:text-red-600">
                    Remove
                  </button>
                )}
              </div>
              {errors.imageUrl && <p className="text-xs text-red-600 mt-1">{errors.imageUrl}</p>}
            </div>

            <div className="w-64">
              <label htmlFor="status" className="block text-sm font-semibold text-gray-900 mb-2">Status</label>
              <select id="status" name="status" value={form.status} onChange={set} className={input}>
                {STORY_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => navigate('/admin/impact')} className="px-4 py-2 rounded-lg border border-gray-200 text-sm">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading || !canEdit}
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

export default ImpactStoryFormPage;
