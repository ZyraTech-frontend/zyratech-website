/**
 * Projects (admin) - portfolio projects shown on the website. C-072 redesign in the dashboard style.
 * Uses the real statuses from the API (published, draft, archived).
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  CalendarDays, ChevronLeft, ChevronRight, Edit3, ExternalLink, Eye, EyeOff, FolderKanban, Globe, LayoutGrid, List, Plus,
  Star, Trash2, Users,
} from 'lucide-react';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import { useAuth } from '../../../hooks/useAuth';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import PageIntro from '../../../components/admin/layout/PageIntro';
import projectsService from '../../../services/projectsService';
import { DataState, SkeletonCards } from '../../../components/states';
import { Card } from '../../../components/admin/dashboard/overview/OverviewCards';
import {
  ActionsMenu, ProjectStatusPill, SearchInput, Select, Tabs,
} from '../../../components/admin/projects/ProjectAdminUI';
import { categoriesOf, projectStats } from '../../../utils/projectAdmin';

const PER_PAGE = 12;
const NO_ACCESS = 'You need the Software projects permission';

const startText = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : null);

const Cover = ({ project, className = '' }) => (
  <div className={`relative overflow-hidden bg-gray-100 ${className}`}>
    {project.image ? (
      <img src={project.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
    ) : (
      <div className="flex h-full w-full items-center justify-center text-gray-300"><FolderKanban size={28} aria-hidden="true" /></div>
    )}
  </div>
);

const Progress = ({ value }) => {
  const has = value !== null && value !== undefined && Number.isFinite(Number(value));
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">Progress</span>
        <span className="tabular-nums font-medium text-gray-900">{has ? `${value}%` : 'Not set'}</span>
      </div>
      <div className="mt-1.5 h-1.5 rounded-full bg-gray-100 overflow-hidden" aria-hidden="true">
        {has && <div className="h-full rounded-full bg-[#004fa2]" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />}
      </div>
    </div>
  );
};

const ProjectsManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userPermissions, userRole } = useAuth();
  const role = String(userRole || '').toLowerCase();
  const canManage = role === 'super_admin' || role === 'super admin' || (userPermissions?.includes('projects') ?? false);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [view, setView] = useState('grid');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await projectsService.getAdminProjects({ limit: 1000 });
      setProjects((response.projects || []).map((p) => ({
        ...p,
        image: p.coverImageUrl || p.image,
        team: p.teamSize ?? p.team ?? null,
        link: p.projectLink || p.link,
      })));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => projectStats(projects), [projects]);
  const categories = useMemo(() => categoriesOf(projects), [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => status === 'all' || p.status === status)
      .filter((p) => category === 'all' || p.category === category)
      .filter((p) => !featuredOnly || p.featured)
      .filter((p) => !q || [p.title, p.description, p.clientName, ...(p.technologies || [])].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [projects, search, status, category, featuredOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const filtersOn = search || category !== 'all' || status !== 'all' || featuredOnly;
  const resetFilters = () => { setSearch(''); setCategory('all'); setStatus('all'); setFeaturedOnly(false); setPage(1); };

  const denied = () => dispatch(addNotification({ type: 'error', title: 'Permission required', message: 'You do not have permission to manage projects.', duration: 6000 }));

  const togglePublish = async (project) => {
    if (!canManage) { denied(); return; }
    const next = project.status === 'published' ? 'draft' : 'published';
    try {
      await projectsService.updateProject(project.id, { status: next });
      setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, status: next } : p)));
      dispatch(addNotification({ type: 'success', message: next === 'published' ? `"${project.title}" is live on the website` : `"${project.title}" moved to drafts` }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: `Couldn't update the project: ${err.message}` }));
    }
  };

  const remove = (project) => {
    if (!canManage) { denied(); return; }
    dispatch(openConfirmDialog({
      title: 'Delete project',
      message: `Delete "${project.title}"? It will be removed from the website. This can't be undone.`,
      isDangerous: true,
      onConfirm: async () => {
        try {
          await projectsService.deleteProject(project.id);
          setProjects((prev) => prev.filter((p) => p.id !== project.id));
          dispatch(addNotification({ type: 'success', message: 'Project deleted' }));
        } catch (err) {
          dispatch(addNotification({ type: 'error', message: `Couldn't delete the project: ${err.message}` }));
        }
      },
    }));
  };

  const menuItems = (p) => [
    { label: 'View', icon: Eye, onClick: () => navigate(`/admin/projects/${p.id}`) },
    { label: 'Edit', icon: Edit3, onClick: () => (canManage ? navigate(`/admin/projects/edit/${p.id}`) : denied()), disabled: !canManage, reason: NO_ACCESS },
    { label: p.status === 'published' ? 'Move to drafts' : 'Publish', icon: p.status === 'published' ? EyeOff : Globe, onClick: () => togglePublish(p), disabled: !canManage, reason: NO_ACCESS },
    p.link && { label: 'Open live link', icon: ExternalLink, onClick: () => window.open(p.link, '_blank', 'noopener,noreferrer') },
    { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(p), disabled: !canManage, reason: NO_ACCESS },
  ];

  const summary = [
    { label: 'Projects', value: stats.total, sub: categories.length ? `${categories.length} categories` : null },
    { label: 'Live on the website', value: stats.published, sub: stats.total ? `${Math.round((stats.published / stats.total) * 100)}% of all` : null },
    { label: 'Drafts', value: stats.draft, sub: stats.archived ? `${stats.archived} archived` : 'Not visible yet' },
    { label: 'Featured', value: stats.featured, sub: 'Shown on the home page' },
  ];

  return (
    <AdminLayout>
      <PageIntro>
        <div className="max-w-[1480px] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pt-1 pb-6">
          <div>
            <h1 className="text-[32px] sm:text-[40px] leading-[1.1] font-medium text-gray-900 tracking-[-0.02em]">Projects</h1>
            <p className="mt-2 text-sm text-gray-500">Portfolio projects and case studies shown on the website.</p>
          </div>
          <button
            type="button"
            onClick={() => (canManage ? navigate('/admin/projects/new') : denied())}
            title={!canManage ? NO_ACCESS : undefined}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#004fa2] px-5 py-3 text-sm font-medium text-white hover:bg-[#003f82] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90 transition-colors"
          >
            <Plus size={16} aria-hidden="true" /> Add project
          </button>
        </div>
      </PageIntro>

      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && !error && projects.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {summary.map((s, i) => (
              <section key={s.label} className={`rounded-3xl p-5 ${i === 0 ? 'bg-[#004fa2] text-white' : 'bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]'}`}>
                <p className={`text-sm ${i === 0 ? 'text-white/70' : 'text-gray-500'}`}>{s.label}</p>
                <p className={`mt-2 text-4xl font-medium tabular-nums tracking-tight ${i === 0 ? '' : 'text-gray-900'}`}>{s.value}</p>
                {s.sub && <p className={`mt-1 text-xs ${i === 0 ? 'text-white/60' : 'text-gray-400'}`}>{s.sub}</p>}
              </section>
            ))}
          </div>
        )}

        <Card className="!p-0">
          <div className="flex flex-col xl:flex-row xl:items-center gap-3 p-5">
            <Tabs
              label="Filter by status"
              value={status}
              onChange={(v) => { setStatus(v); setPage(1); }}
              items={[
                { value: 'all', label: 'All', count: stats.total },
                { value: 'published', label: 'Published', count: stats.published },
                { value: 'draft', label: 'Drafts', count: stats.draft },
                ...(stats.archived ? [{ value: 'archived', label: 'Archived', count: stats.archived }] : []),
              ]}
            />
            <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
              <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search title, client, technology…" />
              <Select
                label="Category"
                value={category}
                onChange={(v) => { setCategory(v); setPage(1); }}
                options={[{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c, label: c }))]}
              />
              <button
                type="button"
                aria-pressed={featuredOnly}
                onClick={() => { setFeaturedOnly((f) => !f); setPage(1); }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 transition-colors ${
                  featuredOnly ? 'border-[#004fa2]/30 bg-[#004fa2]/5 text-[#004fa2]' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Star size={15} className={featuredOnly ? 'fill-current' : ''} aria-hidden="true" /> Featured
              </button>
              <div className="inline-flex rounded-full bg-gray-100 p-1" role="group" aria-label="Layout">
                {[['grid', LayoutGrid, 'Grid view'], ['list', List, 'List view']].map(([key, Icon, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-label={label}
                    aria-pressed={view === key}
                    onClick={() => setView(key)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30 ${view === key ? 'bg-white text-gray-900 shadow-[0_1px_2px_rgba(16,24,40,0.08)]' : 'text-gray-500 hover:text-gray-800'}`}
                  >
                    <Icon size={16} aria-hidden="true" />
                  </button>
                ))}
              </div>
              {filtersOn && (
                <button type="button" onClick={resetFilters} className="rounded-full px-3 py-2.5 text-sm text-[#004fa2] hover:bg-[#004fa2]/5 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">Clear</button>
              )}
            </div>
          </div>
        </Card>

        <DataState
          loading={loading}
          error={error}
          isEmpty={rows.length === 0}
          onRetry={load}
          skeleton={<SkeletonCards count={8} columns="sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4" withImage />}
          empty={projects.length > 0
            ? { message: 'No projects match these filters.', actionLabel: 'Clear filters', onAction: resetFilters }
            : { message: 'No projects yet.', actionLabel: 'Add project', onAction: () => (canManage ? navigate('/admin/projects/new') : denied()) }}
        >
          {view === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
              {rows.map((p) => (
                <article key={p.id} className="group flex flex-col rounded-3xl bg-white p-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] transition-shadow">
                  <div className="relative">
                    <Cover project={p} className="aspect-[16/10] rounded-[20px]" />
                    <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                      {p.category && <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-gray-800 backdrop-blur">{p.category}</span>}
                      {p.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-[#004fa2] backdrop-blur">
                          <Star size={12} className="fill-current" aria-hidden="true" /> Featured
                        </span>
                      )}
                    </div>
                    <ProjectStatusPill status={p.status} className="absolute right-3 top-3 bg-white/90 backdrop-blur" />
                  </div>

                  <div className="flex flex-1 flex-col px-2.5 pb-1.5 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/admin/projects/${p.id}`} className="font-medium text-gray-900 leading-snug line-clamp-2 hover:text-[#004fa2] outline-none focus-visible:underline">
                        {p.title}
                      </Link>
                      <div className="-mr-1.5 -mt-1.5"><ActionsMenu items={menuItems(p)} label={`Actions for ${p.title}`} /></div>
                    </div>
                    {p.clientName && <p className="text-xs text-gray-400 mt-0.5">For {p.clientName}</p>}
                    <p className="mt-2 text-sm text-gray-500 line-clamp-2">{p.description || 'No description yet.'}</p>

                    {p.technologies?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {p.technologies.slice(0, 3).map((t) => (
                          <span key={t} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600">{t}</span>
                        ))}
                        {p.technologies.length > 3 && <span className="rounded-full px-1.5 py-0.5 text-xs text-gray-400">+{p.technologies.length - 3}</span>}
                      </div>
                    )}

                    <div className="mt-auto pt-4 space-y-3">
                      <Progress value={p.progress} />
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span className="inline-flex items-center gap-1.5"><Users size={13} aria-hidden="true" />{p.team != null ? `${p.team} ${p.team === 1 ? 'member' : 'members'}` : 'Team not set'}</span>
                        {startText(p.startDate) && <span className="inline-flex items-center gap-1.5"><CalendarDays size={13} aria-hidden="true" />{startText(p.startDate)}</span>}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <Card className="!p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-400">
                      <th className="px-5 py-3 font-medium">Project</th>
                      <th className="px-5 py-3 font-medium">Category</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium w-44">Progress</th>
                      <th className="px-5 py-3 font-medium">Team</th>
                      <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((p) => (
                      <tr key={p.id} className="group border-t border-gray-100 hover:bg-gray-50/70">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Cover project={p} className="w-16 h-11 shrink-0 rounded-xl" />
                            <div className="min-w-0">
                              <Link to={`/admin/projects/${p.id}`} className="flex items-center gap-1.5 font-medium text-gray-900 hover:text-[#004fa2] outline-none focus-visible:underline">
                                <span className="truncate max-w-[300px]">{p.title}</span>
                                {p.featured && <Star size={13} className="shrink-0 fill-current text-[#004fa2]" aria-label="Featured" />}
                              </Link>
                              <p className="text-xs text-gray-500 truncate max-w-[300px]">{p.technologies?.slice(0, 3).join(' · ') || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-gray-600">{p.category || '—'}</td>
                        <td className="px-5 py-3"><ProjectStatusPill status={p.status} /></td>
                        <td className="px-5 py-3"><Progress value={p.progress} /></td>
                        <td className="px-5 py-3 text-gray-600">{p.team ?? '—'}</td>
                        <td className="px-5 py-3"><div className="flex justify-end"><ActionsMenu items={menuItems(p)} label={`Actions for ${p.title}`} /></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {totalPages > 1 && (
            <div className="mt-5 flex items-center justify-between gap-3 text-sm">
              <p className="text-gray-500">{(current - 1) * PER_PAGE + 1}–{Math.min(current * PER_PAGE, filtered.length)} of {filtered.length}</p>
              <div className="flex items-center gap-1">
                <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)} className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-gray-600 disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"><ChevronLeft size={17} aria-hidden="true" /></button>
                <span className="px-2 text-gray-600 tabular-nums">Page {current} of {totalPages}</span>
                <button type="button" aria-label="Next page" disabled={current === totalPages} onClick={() => setPage(current + 1)} className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-gray-600 disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"><ChevronRight size={17} aria-hidden="true" /></button>
              </div>
            </div>
          )}
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default ProjectsManagementPage;
