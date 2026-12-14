/**
 * Impact Management (Admin) — Q-001
 * Figures (home page and /impact, in this order) and success stories (published ones appear on /impact),
 * stored in the backend Impact tables. Needs the "content" permission key.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, BarChart3, Edit, Plus, Quote, Trash2 } from 'lucide-react';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { DataState, SkeletonList } from '../../../components/states';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import useAdminAccess from '../../../hooks/useAdminAccess';
import impactService from '../../../services/impactService';

const errorText = (err, fallback) => err?.userMessage || err?.response?.data?.error?.message || fallback;

const ImpactManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { can } = useAdminAccess();
  const canEdit = can('content');
  const [tab, setTab] = useState('metrics');

  const [metrics, setMetrics] = useState([]);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [m, s] = await Promise.all([impactService.listMetrics(), impactService.listStories()]);
      setMetrics([...m].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      setStories(s);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const notify = (type, message) => dispatch(addNotification({ type, message }));

  const move = async (index, delta) => {
    const next = [...metrics];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setMetrics(next);
    setBusy(true);
    try {
      await impactService.reorderMetrics(next.map((m) => m.id));
    } catch (err) {
      notify('error', errorText(err, 'Could not save the new order'));
      load();
    } finally {
      setBusy(false);
    }
  };

  const remove = (kind, item) => {
    dispatch(
      openConfirmDialog({
        title: kind === 'metric' ? 'Delete figure' : 'Delete story',
        message: `Delete "${kind === 'metric' ? item.label : item.title}"? This cannot be undone.`,
        confirmText: 'Delete',
        isDangerous: true,
        onConfirm: async () => {
          try {
            if (kind === 'metric') await impactService.deleteMetric(item.id);
            else await impactService.deleteStory(item.id);
            notify('success', 'Deleted');
            load();
          } catch (err) {
            notify('error', errorText(err, 'Could not delete'));
          }
        },
      })
    );
  };

  const isMetrics = tab === 'metrics';
  const items = isMetrics ? metrics : stories;
  const newPath = isMetrics ? '/admin/impact/metrics/new' : '/admin/impact/stories/new';

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Impact</h1>
            <p className="text-sm text-gray-500 mt-1">
              Figures show on the home page and the Impact page, in this order. Published stories show on the Impact page.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(newPath)}
            disabled={!canEdit}
            title={canEdit ? undefined : 'Needs the Content permission'}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#004fa2] text-white text-sm font-medium disabled:opacity-50"
          >
            <Plus size={16} /> {isMetrics ? 'Add figure' : 'Add story'}
          </button>
        </div>

        <div role="tablist" className="flex gap-2 border-b border-gray-200">
          {[
            { id: 'metrics', label: `Figures (${metrics.length})`, icon: BarChart3 },
            { id: 'stories', label: `Stories (${stories.length})`, icon: Quote },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 -mb-px border-b-2 text-sm font-medium ${
                tab === id ? 'border-[#004fa2] text-[#004fa2]' : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        <DataState
          loading={loading}
          error={error}
          isEmpty={items.length === 0}
          onRetry={load}
          skeleton={<SkeletonList />}
          empty={{
            message: isMetrics ? 'No figures yet.' : 'No stories yet.',
            actionLabel: canEdit ? (isMetrics ? 'Add figure' : 'Add story') : undefined,
            onAction: canEdit ? () => navigate(newPath) : undefined,
          }}
        >
          <ul className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
            {isMetrics
              ? metrics.map((m, i) => (
                  <li key={m.id} className="flex items-center gap-4 px-4 py-3">
                    <div className="w-24 shrink-0 text-xl font-bold text-[#004fa2]">
                      {m.value}
                      {m.suffix || ''}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 truncate">{m.label}</p>
                      {m.description && <p className="text-xs text-gray-500 truncate">{m.description}</p>}
                    </div>
                    {canEdit && (
                      <div className="flex items-center gap-1">
                        <button type="button" aria-label={`Move ${m.label} up`} disabled={busy || i === 0} onClick={() => move(i, -1)} className="p-2 rounded hover:bg-gray-100 disabled:opacity-30">
                          <ArrowUp size={16} />
                        </button>
                        <button type="button" aria-label={`Move ${m.label} down`} disabled={busy || i === metrics.length - 1} onClick={() => move(i, 1)} className="p-2 rounded hover:bg-gray-100 disabled:opacity-30">
                          <ArrowDown size={16} />
                        </button>
                        <button type="button" aria-label={`Edit ${m.label}`} onClick={() => navigate(`/admin/impact/metrics/${m.id}`)} className="p-2 rounded hover:bg-gray-100">
                          <Edit size={16} />
                        </button>
                        <button type="button" aria-label={`Delete ${m.label}`} onClick={() => remove('metric', m)} className="p-2 rounded hover:bg-red-50 text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </li>
                ))
              : stories.map((s) => (
                  <li key={s.id} className="flex items-center gap-4 px-4 py-3">
                    {s.imageUrl ? (
                      <img src={s.imageUrl} alt="" className="w-12 h-12 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-100 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 truncate">{s.title}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {[s.personName, s.personRole].filter(Boolean).join(' · ') || 'No person named'}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        s.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {s.status === 'published' ? 'Published' : 'Draft'}
                    </span>
                    {canEdit && (
                      <div className="flex items-center gap-1">
                        <button type="button" aria-label={`Edit ${s.title}`} onClick={() => navigate(`/admin/impact/stories/${s.id}`)} className="p-2 rounded hover:bg-gray-100">
                          <Edit size={16} />
                        </button>
                        <button type="button" aria-label={`Delete ${s.title}`} onClick={() => remove('story', s)} className="p-2 rounded hover:bg-red-50 text-red-600">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </li>
                ))}
          </ul>
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default ImpactManagementPage;
