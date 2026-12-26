/**
 * Training courses (admin) - C-085 redesign in the dashboard style.
 * Reference: "Manage Course - Education Management System" by Panze (Dribbble).
 * Each card shows the course's applications waiting for review and links to them.
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Clock, Edit3, ExternalLink, Eye, EyeOff, Plus, Trash2, Users } from 'lucide-react';
import { fetchCourses, deleteCourse, togglePublishCourse } from '../../../store/slices/coursesSlice';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import trainingApplicationService from '../../../services/trainingApplicationService';
import { getCourseImageUrl } from '../../../utils/imageUrl';
import { DataState, SkeletonCards } from '../../../components/states';
import { ActionsMenu, Button, PageHeader, Pager, Pill, SearchInput, Select, StatRow, Tabs, Toolbar } from '../../../components/admin/ui/AdminKit';
import {
  CATEGORY, CATEGORY_ORDER, COURSE_STATUS, appsByCourse, courseStats, courseStatus, matchesCourse, normalizeEnrollment, priceInfo,
} from '../../../utils/trainingAdmin';

const PER_PAGE = 9;
const NO_ACCESS = 'You need the Training courses permission';

const TrainingCoursesPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userPermissions, userRole } = useAuth();
  const perms = userPermissions || [];
  const canEdit = userRole === 'super_admin' || perms.includes('training_courses');
  const canSeeApps = userRole === 'super_admin' || perms.includes('enrollments');
  const { items: courses = [], loading, error } = useSelector((state) => state.courses);

  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [apps, setApps] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = () => dispatch(fetchCourses({ limit: 100 }));
  useEffect(() => { dispatch(fetchCourses({ limit: 100 })); }, [dispatch]);

  // Applications per course, for the "to review" badge (needs the enrollments permission).
  useEffect(() => {
    if (!canSeeApps) return;
    trainingApplicationService.getAllApplications({ page: 1, limit: 100 })
      .then((res) => setApps((Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []).map(normalizeEnrollment)))
      .catch(() => setApps([]));
  }, [canSeeApps]);

  const stats = useMemo(() => courseStats(courses), [courses]);
  const perCourse = useMemo(() => appsByCourse(apps || []), [apps]);
  const rows = useMemo(() => courses
    .filter((c) => status === 'all' || courseStatus(c) === status)
    .filter((c) => category === 'all' || String(c.category || '').toLowerCase() === category)
    .filter((c) => matchesCourse(c, search)), [courses, status, category, search]);
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const filtersOn = search || status !== 'all' || category !== 'all';
  const reset = () => { setSearch(''); setStatus('all'); setCategory('all'); setPage(1); };

  const togglePublish = async (c) => {
    const live = courseStatus(c) === 'active';
    setBusyId(c.id);
    try {
      await dispatch(togglePublishCourse({ id: c.id, status: live ? 'draft' : 'active' })).unwrap();
      dispatch(addNotification({ type: 'success', message: live ? `"${c.title}" moved to drafts` : `"${c.title}" is live on the website` }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: typeof err === 'string' && err ? err : "Couldn't change the course. Please try again." }));
    } finally {
      setBusyId(null);
    }
  };

  const remove = (c) => dispatch(openConfirmDialog({
    title: 'Delete course',
    message: `Delete "${c.title}"? It disappears from the website. Applications already made are kept.`,
    confirmText: 'Delete',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await dispatch(deleteCourse(c.id)).unwrap();
        dispatch(addNotification({ type: 'success', message: 'Course deleted' }));
      } catch (err) {
        dispatch(addNotification({ type: 'error', message: typeof err === 'string' && err ? err : "Couldn't delete the course" }));
      }
    },
  }));

  const menu = (c) => {
    const live = courseStatus(c) === 'active';
    return [
      { label: 'Open', icon: Eye, onClick: () => navigate(`/admin/training/view/${c.id}`) },
      canEdit && { label: 'Edit', icon: Edit3, onClick: () => navigate(`/admin/training/edit/${c.id}`) },
      canEdit && (live
        ? { label: 'Move to drafts', icon: EyeOff, onClick: () => togglePublish(c) }
        : { label: 'Publish', icon: Eye, onClick: () => togglePublish(c) }),
      canSeeApps && { label: 'See applications', icon: Users, onClick: () => navigate(`/admin/course-applications?course=${encodeURIComponent(c.title)}`) },
      live && { label: 'Open on the website', icon: ExternalLink, onClick: () => window.open(`/training/course/${c.id}`, '_blank', 'noopener') },
      canEdit && { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(c) },
    ];
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Training courses"
        subtitle="The courses on the training website, and how many people are in each."
        actions={<Button variant="primary" icon={Plus} disabled={!canEdit} title={!canEdit ? NO_ACCESS : undefined} onClick={() => navigate('/admin/training/new')}>New course</Button>}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {courses.length > 0 && (
          <StatRow items={[
            { label: 'Live courses', value: stats.live, sub: `${stats.drafts} draft · ${stats.closed} closed`, onClick: () => { reset(); setStatus('active'); }, active: status === 'active' },
            { label: 'People enrolled', value: stats.enrolled, sub: `Across ${stats.total} course${stats.total === 1 ? '' : 's'}` },
            { label: 'Applications to review', value: apps === null ? (canSeeApps ? '…' : '—') : apps.filter((a) => a.status === 'pending').length, sub: canSeeApps ? 'Open Course applications' : 'Needs the Course applications permission', onClick: canSeeApps ? () => navigate('/admin/course-applications?status=pending') : undefined },
            { label: 'Internships', value: stats.byCat.internship, sub: `${stats.byCat.basic} basic · ${stats.byCat.intermediate} intermediate · ${stats.byCat.advanced} advanced`, onClick: () => { reset(); setCategory('internship'); }, active: category === 'internship' },
          ]} />
        )}

        <Toolbar>
          <Tabs
            label="Filter by status"
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            items={[
              { value: 'all', label: 'All', count: stats.total },
              { value: 'active', label: 'Live', count: stats.live },
              { value: 'draft', label: 'Drafts', count: stats.drafts },
              ...(stats.closed ? [{ value: 'archived', label: 'Closed', count: stats.closed }] : []),
            ]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search title, instructor, level…" label="Search courses" />
            <Select label="Programme" value={category} onChange={(v) => { setCategory(v); setPage(1); }} options={[{ value: 'all', label: 'All programmes' }, ...CATEGORY_ORDER.map((k) => ({ value: k, label: `${CATEGORY[k]} (${stats.byCat[k]})` }))]} />
            {filtersOn && <Button variant="ghost" className="px-3" onClick={reset}>Clear</Button>}
          </div>
        </Toolbar>

        <DataState
          loading={loading && !courses.length}
          error={error && !courses.length ? { message: error } : null}
          isEmpty={rows.length === 0}
          onRetry={load}
          skeleton={<SkeletonCards count={6} withImage columns="sm:grid-cols-2 xl:grid-cols-3" />}
          empty={courses.length
            ? { message: 'No courses match these filters.', actionLabel: 'Clear filters', onAction: reset }
            : { message: 'No courses yet.', actionLabel: canEdit ? 'Add the first course' : undefined, onAction: canEdit ? () => navigate('/admin/training/new') : undefined }}
        >
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((c) => {
              const st = COURSE_STATUS[courseStatus(c)] || COURSE_STATUS.draft;
              const price = priceInfo(c);
              const img = getCourseImageUrl(c);
              const cat = CATEGORY[String(c.category || '').toLowerCase()] || c.category;
              const counts = perCourse[c.title];
              const enrolled = Number(c.enrollments ?? c.enrollmentCount) || 0;
              return (
                <article key={c.id} className={`group flex flex-col rounded-3xl bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] ${busyId === c.id ? 'opacity-60' : ''}`}>
                  <button type="button" onClick={() => navigate(`/admin/training/view/${c.id}`)} className="relative block aspect-[16/9] overflow-hidden rounded-2xl bg-[#004fa2]/5 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40" aria-label={`Open ${c.title}`}>
                    {img && <img src={img} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
                    <span className="absolute left-3 top-3 flex gap-1.5">
                      <Pill config={st} className="bg-white/95 shadow-sm" />
                      {c.badge && <span className="rounded-full bg-gray-900/80 px-2.5 py-1 text-xs font-medium text-white">{c.badge}</span>}
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col px-3 pb-2 pt-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-medium text-[#004fa2]">{[cat, c.level && String(c.level).toLowerCase() !== String(cat).toLowerCase() ? c.level : null].filter(Boolean).join(' · ')}</p>
                      <div className="-mr-1 -mt-1"><ActionsMenu items={menu(c)} label={`Actions for ${c.title}`} /></div>
                    </div>
                    <h2 className="mt-1 text-[17px] font-medium leading-snug text-gray-900 line-clamp-2">{c.title}</h2>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                      {c.duration && <span className="inline-flex items-center gap-1"><Clock size={14} aria-hidden="true" />{c.duration}</span>}
                      <span className="inline-flex items-center gap-1"><Users size={14} aria-hidden="true" />{enrolled} enrolled</span>
                    </p>

                    {canSeeApps && (
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/course-applications?course=${encodeURIComponent(c.title)}`)}
                        className="mt-4 flex items-center justify-between rounded-2xl bg-gray-50 px-4 py-3 text-sm outline-none hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-[#004fa2]/30"
                      >
                        <span className="text-gray-700">{apps === null ? 'Applications…' : `${counts?.total || 0} application${counts?.total === 1 ? '' : 's'}`}</span>
                        {counts?.pending ? <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">{counts.pending} to review</span> : null}
                      </button>
                    )}

                    <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                      <div>
                        {price.was && <p className="text-xs text-gray-400"><s>{price.was}</s> <span className="font-medium text-emerald-600">−{price.pct}%</span></p>}
                        <p className="text-lg font-semibold tracking-tight text-gray-900">{price.now}</p>
                      </div>
                      {canEdit && (
                        <Button className="px-4 py-2" icon={courseStatus(c) === 'active' ? EyeOff : Eye} disabled={busyId === c.id} onClick={() => togglePublish(c)}>
                          {courseStatus(c) === 'active' ? 'Unpublish' : 'Publish'}
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <Pager page={page} total={rows.length} perPage={PER_PAGE} onPage={setPage} />
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default TrainingCoursesPage;
