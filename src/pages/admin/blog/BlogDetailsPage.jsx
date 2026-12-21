/**
 * Article details (admin) - C-079 redesign in the dashboard style.
 * The middle column previews the article the way the website shows it.
 * Five states: loading (delayed skeleton), error (Try again), not found, populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  CalendarDays, Clock, Edit3, ExternalLink, Eye, EyeOff, FileText, Hash, Link2, SearchX, Star, StarOff, Tag, Trash2, UserRound,
} from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import blogService from '../../../services/blogService';
import { useAuth } from '../../../hooks/useAuth';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
import { Card, CardHeader } from '../../../components/admin/dashboard/overview/OverviewCards';
import { ActionsMenu, Avatar, BackLink, Button, CopyChip, Field, PageHeader, Pill } from '../../../components/admin/ui/AdminKit';
import { ARTICLE_STATUS, FALLBACK_COVER, FEATURED_PILL, NO_BLOG_ACCESS } from '../../../components/admin/blog/blogConfig';
import { paragraphs, publishText, visibleTags, withFeatured } from '../../../utils/blogView';

const dateTime = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Unknown');

const BlogDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userPermissions, userRole } = useAuth();
  const canBlog = userRole === 'super_admin' || (userPermissions || []).includes('blog_articles');

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    try {
      setArticle(await blogService.getAdminArticleById(id));
    } catch (err) {
      if (err?.response?.status === 404) setArticle(null);
      else setLoadError(err);
    } finally {
      setLoading(false);
    }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const errText = (err, fallback) => err?.response?.data?.error?.message || err?.response?.data?.message || fallback;

  const save = async (changes, done) => {
    setBusy(true);
    try {
      const updated = await blogService.updateArticle(id, changes);
      setArticle((prev) => ({ ...prev, ...(updated || changes) }));
      dispatch(addNotification({ type: 'success', message: done }));
    } catch (err) {
      dispatch(addNotification({ type: 'error', message: errText(err, "Couldn't save the change") }));
    } finally {
      setBusy(false);
    }
  };

  const remove = () => dispatch(openConfirmDialog({
    title: 'Delete article',
    message: `Delete "${article.title}"? It disappears from the website straight away and can't be brought back.`,
    confirmText: 'Delete',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await blogService.deleteArticle(id);
        dispatch(addNotification({ type: 'success', message: 'Article deleted' }));
        navigate('/admin/blog');
      } catch (err) {
        dispatch(addNotification({ type: 'error', message: errText(err, "Couldn't delete the article") }));
      }
    },
  }));

  const back = <BackLink to="/admin/blog" label="All articles" />;

  if (loading) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></div></AdminLayout>;
  if (loadError) return <AdminLayout><div className="max-w-[1480px] space-y-5">{back}<div className="bg-white rounded-3xl"><ErrorState error={loadError} onRetry={load} /></div></div></AdminLayout>;
  if (!article) {
    return (
      <AdminLayout>
        <div className="max-w-[1480px] space-y-5">
          {back}
          <div className="bg-white rounded-3xl px-6 py-14 text-center">
            <SearchX className="mx-auto text-gray-300" size={36} aria-hidden="true" />
            <p className="mt-3 font-medium text-gray-900">Article not found</p>
            <p className="text-sm text-gray-500 mt-1">It may have been deleted.</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const live = article.status === 'published';
  const body = paragraphs(article.content);
  const tags = visibleTags(article);
  const publicPath = `/blog/${article.slug}`;

  return (
    <AdminLayout>
      <PageHeader
        back={back}
        eyebrow={(
          <>
            <Pill config={ARTICLE_STATUS[article.status] || ARTICLE_STATUS.draft} />
            {article.featured && <Pill config={FEATURED_PILL} />}
            <span className="text-sm text-gray-400">{article.category}</span>
          </>
        )}
        title={article.title}
        subtitle={[article.authorName, publishText(article), article.readingTime].filter(Boolean).join(' · ')}
        actions={(
          <>
            {live && (
              <a href={publicPath} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-gray-700 ring-1 ring-gray-200 hover:text-[#004fa2] outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                <ExternalLink size={16} aria-hidden="true" />View on website
              </a>
            )}
            <Button
              icon={live ? EyeOff : Eye}
              disabled={!canBlog || busy}
              title={!canBlog ? NO_BLOG_ACCESS : undefined}
              onClick={() => save({ status: live ? 'draft' : 'published' }, live ? 'Moved to drafts. It is no longer on the website.' : 'Published on the website')}
            >
              {live ? 'Move to drafts' : 'Publish'}
            </Button>
            <Button variant="primary" icon={Edit3} disabled={!canBlog} title={!canBlog ? NO_BLOG_ACCESS : undefined} onClick={() => navigate(`/admin/blog/edit/${article.id}`)}>
              Edit article
            </Button>
            {canBlog && (
              <ActionsMenu
                label="More actions"
                items={[
                  article.featured
                    ? { label: 'Remove from featured', icon: StarOff, onClick: () => save({ tags: withFeatured(article.tags, false) }, 'No longer featured') }
                    : { label: 'Feature on the blog', icon: Star, onClick: () => save({ tags: withFeatured(article.tags, true) }, 'Featured. The newest featured article leads the blog page.') },
                  { label: 'Delete article', icon: Trash2, danger: true, onClick: remove },
                ]}
              />
            )}
          </>
        )}
      />

      <div className="max-w-[1480px] grid grid-cols-1 lg:grid-cols-12 gap-5 pb-8">
        <div className="lg:col-span-8">
          <Card className="overflow-hidden p-0">
            <div className="p-3">
              <img
                src={article.image || FALLBACK_COVER}
                alt=""
                decoding="async"
                onError={(e) => { e.currentTarget.src = FALLBACK_COVER; }}
                className="aspect-[2/1] w-full rounded-2xl bg-gray-100 object-cover"
              />
            </div>
            <div className="px-6 pb-8 pt-3 sm:px-10">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Preview, as visitors read it</p>
              {article.excerpt && (
                <p className="mt-4 border-l-4 border-[#004fa2] pl-4 text-lg leading-relaxed text-gray-700">{article.excerpt}</p>
              )}
              <div className="mt-6 max-w-[68ch] space-y-5 text-[16px] leading-[1.8] text-gray-800">
                {body.length
                  ? body.map((p, i) => <p key={i} className="whitespace-pre-line break-words">{p}</p>)
                  : <p className="text-gray-400">No text yet. Use Edit article to write it.</p>}
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <section className={`rounded-3xl p-6 ${live ? 'bg-[#004fa2] text-white' : 'bg-white'}`}>
            <p className={`text-sm ${live ? 'text-white/70' : 'text-gray-500'}`}>On the website</p>
            <p className={`mt-2 text-3xl font-medium tracking-tight ${live ? '' : 'text-gray-900'}`}>{live ? 'Live' : article.status === 'archived' ? 'Archived' : 'Not published'}</p>
            <p className={`mt-1 text-sm ${live ? 'text-white/80' : 'text-gray-500'}`}>
              {live ? 'Anyone can read it on the blog.' : 'Only admins can see it. Publish it when it is ready.'}
            </p>
            {live && (
              <a href={publicPath} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm hover:bg-white/15 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/90">
                <Link2 size={16} className="shrink-0" aria-hidden="true" />
                <span className="truncate">zyratechhub.com{publicPath}</span>
              </a>
            )}
            {article.featured && (
              <p className={`mt-3 flex items-center gap-2 text-sm ${live ? 'text-white/80' : 'text-gray-500'}`}>
                <Star size={15} aria-hidden="true" /> Featured: the newest featured article leads the blog page.
              </p>
            )}
          </section>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <Avatar name={article.authorName} src={article.authorAvatar} size="lg" />
              <div className="min-w-0">
                <p className="text-xs text-gray-400">Written by</p>
                <p className="truncate font-medium text-gray-900">{article.authorName}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <CardHeader title="Details" icon={FileText} />
            <Field icon={Tag} label="Category">{article.category}</Field>
            {tags.length > 1 && (
              <Field icon={Tag} label="Tags">
                <span className="flex flex-wrap gap-1.5">{tags.map((t) => <span key={t} className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">{t}</span>)}</span>
              </Field>
            )}
            <Field icon={Clock} label="Reading time">{article.readingTime}</Field>
            <Field icon={Link2} label="Web address"><CopyChip value={publicPath} label="Copy the web address" /></Field>
            {article.publishedAt && <Field icon={CalendarDays} label="First published">{dateTime(article.publishedAt)}</Field>}
            <Field icon={CalendarDays} label="Created">{dateTime(article.createdAt)}</Field>
            <Field icon={UserRound} label="Last changed">{dateTime(article.updatedAt)}</Field>
            <Field icon={Hash} label="Article ID"><CopyChip value={article.id} label="Copy article ID" /></Field>
          </Card>
        </div>

        <div className="lg:col-span-12">
          <ActivityPanel entity="BlogArticle" entityId={id} />
        </div>
      </div>
    </AdminLayout>
  );
};

export default BlogDetailsPage;
