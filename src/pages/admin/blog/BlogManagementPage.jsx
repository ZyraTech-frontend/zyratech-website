/**
 * Blog (admin) - C-079 redesign in the dashboard style.
 * Loads up to 100 articles once so the counts cover every article, not just the page on screen.
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Edit3, ExternalLink, Eye, EyeOff, Plus, Star, StarOff, Trash2 } from 'lucide-react';
import { openConfirmDialog, addNotification } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import { useAuth } from '../../../hooks/useAuth';
import blogService from '../../../services/blogService';
import { DataState, SkeletonCards } from '../../../components/states';
import {
  ActionsMenu, Avatar, Button, PageHeader, Pager, Pill, SearchInput, Select, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { articleStats, blogCategories, byNewest, matchesSearch, publishText, withFeatured } from '../../../utils/blogView';
import { ARTICLE_STATUS, FALLBACK_COVER, FEATURED_PILL, NO_BLOG_ACCESS } from '../../../components/admin/blog/blogConfig';

const PER_PAGE = 9;

const BlogManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userPermissions, userRole } = useAuth();
  const canBlog = userRole === 'super_admin' || (userPermissions || []).includes('blog_articles');

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await blogService.getAdminArticles({ page: 1, limit: 100 });
      setArticles(byNewest(res.data || []));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const stats = useMemo(() => articleStats(articles), [articles]);
  const categories = useMemo(() => blogCategories(articles), [articles]);
  const rows = useMemo(() => articles
    .filter((a) => status === 'all' || (status === 'featured' ? a.featured : a.status === status))
    .filter((a) => category === 'all' || a.category === category)
    .filter((a) => matchesSearch(a, search)), [articles, status, category, search]);
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const filtersOn = search || status !== 'all' || category !== 'all';
  const reset = () => { setSearch(''); setStatus('all'); setCategory('all'); setPage(1); };

  const errText = (err, fallback) => err?.response?.data?.error?.message || err?.response?.data?.message || fallback;
  const replace = (updated) => setArticles((prev) => prev.map((a) => (a.id === updated.id ? { ...a, ...updated } : a)));

  const save = async (article, changes, done) => {
    setBusyId(article.id);
    try {
      const updated = await blogService.updateArticle(article.id, changes);
      replace(updated || { ...article, ...changes });
      dispatch(addNotification({ type: 'success', message: done }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: errText(err, "Couldn't save the change") }));
    } finally {
      setBusyId(null);
    }
  };

  const remove = (article) => dispatch(openConfirmDialog({
    title: 'Delete article',
    message: `Delete "${article.title}"? It disappears from the website straight away and can't be brought back.`,
    confirmText: 'Delete',
    isDangerous: true,
    onConfirm: async () => {
      setBusyId(article.id);
      try {
        await blogService.deleteArticle(article.id);
        setArticles((prev) => prev.filter((a) => a.id !== article.id));
        dispatch(addNotification({ type: 'success', message: 'Article deleted' }));
      } catch (err) {
        dispatch(addNotification({ type: 'error', message: errText(err, "Couldn't delete the article") }));
      } finally {
        setBusyId(null);
      }
    },
  }));

  const menu = (a) => {
    const live = a.status === 'published';
    return [
      { label: 'Open', icon: Eye, onClick: () => navigate(`/admin/blog/${a.id}`) },
      canBlog && { label: 'Edit', icon: Edit3, onClick: () => navigate(`/admin/blog/edit/${a.id}`) },
      canBlog && (live
        ? { label: 'Move to drafts', icon: EyeOff, onClick: () => save(a, { status: 'draft' }, 'Moved to drafts. It is no longer on the website.') }
        : { label: 'Publish', icon: Eye, onClick: () => save(a, { status: 'published' }, 'Published on the website') }),
      canBlog && (a.featured
        ? { label: 'Remove from featured', icon: StarOff, onClick: () => save(a, { tags: withFeatured(a.tags, false) }, 'No longer featured') }
        : { label: 'Feature on the blog', icon: Star, onClick: () => save(a, { tags: withFeatured(a.tags, true) }, 'Featured. The newest featured article leads the blog page.') }),
      live && { label: 'Open on the website', icon: ExternalLink, onClick: () => window.open(`/blog/${a.slug}`, '_blank', 'noopener') },
      canBlog && { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(a) },
    ];
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Blog"
        subtitle="Articles on the website's blog: write, publish and feature them."
        actions={(
          <Button variant="primary" icon={Plus} disabled={!canBlog} title={!canBlog ? NO_BLOG_ACCESS : undefined} onClick={() => navigate('/admin/blog/new')}>
            New article
          </Button>
        )}
      />

      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && !error && articles.length > 0 && (
          <StatRow items={[
            { label: 'Published', value: stats.published, sub: `${stats.total} article${stats.total === 1 ? '' : 's'} in all`, onClick: () => { reset(); setStatus('published'); }, active: status === 'published' },
            { label: 'Drafts', value: stats.drafts, sub: stats.drafts ? 'Only admins can see these' : 'Nothing waiting', onClick: () => { reset(); setStatus('draft'); }, active: status === 'draft' },
            { label: 'Featured', value: stats.featured, sub: stats.featured ? 'Newest one leads the blog' : 'The newest article leads', onClick: () => { reset(); setStatus('featured'); }, active: status === 'featured' },
            { label: 'Categories', value: stats.categories, sub: categories.slice(0, 2).map((c) => c.name).join(' · ') || 'None yet' },
          ]} />
        )}

        <Toolbar>
          <Tabs
            label="Filter by status"
            value={status}
            onChange={(v) => { setStatus(v); setPage(1); }}
            items={[
              { value: 'all', label: 'All', count: stats.total },
              { value: 'published', label: 'Published', count: stats.published },
              { value: 'draft', label: 'Drafts', count: stats.drafts },
              ...(stats.archived ? [{ value: 'archived', label: 'Archived', count: stats.archived }] : []),
            ]}
          />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search title, category, tag…" label="Search articles" />
            <Select label="Category" value={category} onChange={(v) => { setCategory(v); setPage(1); }} options={[{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c.name, label: `${c.name} (${c.count})` }))]} />
            {filtersOn && <Button variant="ghost" className="px-3" onClick={reset}>Clear</Button>}
          </div>
        </Toolbar>

        <DataState
          loading={loading}
          error={error}
          isEmpty={rows.length === 0}
          onRetry={load}
          skeleton={<SkeletonCards count={6} withImage columns="sm:grid-cols-2 xl:grid-cols-3" />}
          empty={articles.length > 0
            ? { message: 'No articles match these filters.', actionLabel: 'Clear filters', onAction: reset }
            : { message: 'No articles yet.', actionLabel: canBlog ? 'Write the first article' : undefined, onAction: canBlog ? () => navigate('/admin/blog/new') : undefined }}
        >
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((a) => {
              const st = ARTICLE_STATUS[a.status] || ARTICLE_STATUS.draft;
              return (
                <article key={a.id} className={`group flex flex-col rounded-3xl bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)] transition-shadow ${busyId === a.id ? 'opacity-60' : ''}`} aria-busy={busyId === a.id}>
                  <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-gray-100">
                    <img
                      src={a.image || FALLBACK_COVER}
                      alt=""
                      decoding="async"
                      loading="lazy"
                      onError={(e) => { e.currentTarget.src = FALLBACK_COVER; }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="absolute left-3 top-3 flex gap-1.5">
                      <Pill config={st} className="bg-white/95 shadow-sm" />
                      {a.featured && <Pill config={FEATURED_PILL} className="bg-white/95 shadow-sm" />}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col px-3 pb-2 pt-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-medium text-[#004fa2]">{a.category}</p>
                      <div className="-mr-1 -mt-1"><ActionsMenu items={menu(a)} label={`Actions for ${a.title}`} /></div>
                    </div>
                    <h2 className="mt-1 text-[17px] font-medium leading-snug text-gray-900 line-clamp-2">
                      <button type="button" onClick={() => navigate(`/admin/blog/${a.id}`)} className="text-left outline-none hover:text-[#004fa2] focus-visible:text-[#004fa2]">
                        {a.title}
                      </button>
                    </h2>
                    {a.excerpt && <p className="mt-1.5 text-sm text-gray-500 line-clamp-2">{a.excerpt}</p>}
                    <div className="mt-auto flex items-center gap-2.5 pt-4 text-xs text-gray-500">
                      <Avatar name={a.authorName} src={a.authorAvatar} size="sm" />
                      <span className="min-w-0 truncate font-medium text-gray-700">{a.authorName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{publishText(a)}</span>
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

export default BlogManagementPage;
