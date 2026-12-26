/**
 * Gallery (admin) - C-144 redesign in the dashboard style. Layout after "Media Library UI" by Krešimir Galić (Dribbble).
 * Albums as picture cards; an album opens on its own page (AlbumPage), where photos are added, ordered and removed.
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff, FolderOpen, Globe, Images, Plus, Trash2 } from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import galleryService from '../../../services/galleryService';
import { DataState, SkeletonCards } from '../../../components/states';
import {
  ActionsMenu, Button, PageHeader, Pager, Pill, SearchInput, Select, StatRow, Tabs, Toolbar,
} from '../../../components/admin/ui/AdminKit';
import { ALBUM_STATUS, CATEGORIES, categoryText, coverOf, photoCount, photosOf } from '../../../utils/galleryView';
import { timeAgo } from '../../../utils/activityLogView';
import usePageCache from '../../../hooks/usePageCache';
import useKeptState from '../../../hooks/useKeptState';

const NONE = [];
const PER_PAGE = 12;

/** The cover, with two more photos beside it when the album has them. */
const AlbumPicture = ({ album }) => {
  const cover = coverOf(album);
  const more = photosOf(album).filter((m) => m.type !== 'video' && m.url !== cover).slice(0, 2);
  if (!cover) {
    return <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-gray-400"><FolderOpen size={30} aria-hidden="true" /><span className="text-xs">No photos yet</span></span>;
  }
  const img = 'h-full w-full object-cover';
  return (
    <span className={`grid h-full gap-1 ${more.length === 2 ? 'grid-cols-3' : 'grid-cols-1'}`}>
      <span className={`overflow-hidden ${more.length === 2 ? 'col-span-2' : ''}`}><img src={cover} alt="" loading="lazy" decoding="async" className={img} /></span>
      {more.length === 2 && <span className="grid min-h-0 grid-rows-2 gap-1">{more.map((m) => <span key={m.id} className="min-h-0 overflow-hidden"><img src={m.url} alt="" loading="lazy" decoding="async" className={img} /></span>)}</span>}
    </span>
  );
};

const GalleryManagementPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data: albums = NONE, setData, loading, error, reload } = usePageCache('gallery', galleryService.listAlbums);
  const [status, setStatus] = useKeptState('status', 'all');
  const [category, setCategory] = useKeptState('category', '');
  const [search, setSearch] = useKeptState('search', '');
  const [page, setPage] = useKeptState('page', 1);

  const count = (s) => albums.filter((a) => a.status === s).length;
  const published = count('published');
  const drafts = albums.length - published;
  const photos = useMemo(() => albums.reduce((n, a) => n + photosOf(a).length, 0), [albums]);
  const categories = useMemo(() => [...new Set([...CATEGORIES, ...albums.map((a) => a.category).filter(Boolean)])], [albums]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return albums
      .filter((a) => status === 'all' || (status === 'published') === (a.status === 'published'))
      .filter((a) => !category || a.category === category)
      .filter((a) => !q || [a.title, a.description].some((v) => String(v || '').toLowerCase().includes(q)));
  }, [albums, status, category, search]);
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const filtersOn = status !== 'all' || category || search;
  const reset = () => { setStatus('all'); setCategory(''); setSearch(''); setPage(1); };
  const pick = (s) => { setStatus(s); setPage(1); };
  const say = (type, message) => dispatch(addNotification({ type, message }));

  const publish = async (album, next) => {
    try {
      await galleryService.changeAlbum(album.id, { status: next });
      setData((prev = NONE) => prev.map((a) => (a.id === album.id ? { ...a, status: next } : a)));
      say('success', next === 'published' ? `"${album.title}" is on the website` : `"${album.title}" is hidden from the website`);
    } catch (err) { say('error', err.userMessage || "Couldn't change the album. Please try again."); }
  };

  const remove = (album) => dispatch(openConfirmDialog({
    title: 'Delete album',
    message: `Delete "${album.title}" and its ${photoCount(photosOf(album).length)}? This can't be undone.`,
    confirmText: 'Delete',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await galleryService.deleteAlbum(album.id);
        setData((prev = NONE) => prev.filter((a) => a.id !== album.id));
        say('success', 'Album deleted');
      } catch (err) { say('error', err.userMessage || "Couldn't delete the album. Please try again."); }
    },
  }));

  const menu = (a) => [
    { label: 'Open album', icon: Images, onClick: () => navigate(`/admin/gallery/${a.id}`) },
    a.status === 'published'
      ? { label: 'Hide from website', icon: EyeOff, onClick: () => publish(a, 'draft') }
      : { label: 'Put on website', icon: Globe, onClick: () => publish(a, 'published'), disabled: !coverOf(a), reason: 'Add a photo first' },
    a.status === 'published' && { label: 'See on website', icon: Eye, onClick: () => window.open(`/gallery/album/${a.id}`, '_blank', 'noopener') },
    { label: 'Delete', icon: Trash2, danger: true, onClick: () => remove(a) },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Gallery"
        subtitle="Photo albums on the website."
        actions={<Button variant="primary" icon={Plus} onClick={() => navigate('/admin/gallery/new')}>New album</Button>}
      />
      <div className="max-w-[1480px] space-y-5 pb-8">
        {!loading && !error && albums.length > 0 && (
          <StatRow items={[
            { label: 'Photos', value: photos, sub: `In ${albums.length} ${albums.length === 1 ? 'album' : 'albums'}` },
            { label: 'On the website', value: published, sub: 'Visitors can see these albums', onClick: () => pick(status === 'published' ? 'all' : 'published'), active: status === 'published' },
            { label: 'Drafts', value: drafts, sub: drafts ? 'Hidden from visitors' : 'Nothing is hidden', onClick: () => pick(status === 'draft' ? 'all' : 'draft'), active: status === 'draft' },
          ]} />
        )}

        <Toolbar>
          <Tabs label="Filter by status" value={status} onChange={pick} items={[
            { value: 'all', label: 'All', count: albums.length },
            { value: 'published', label: 'On the website', count: published },
            { value: 'draft', label: 'Drafts', count: drafts },
          ]} />
          <div className="flex flex-1 flex-wrap items-center gap-2 xl:justify-end">
            <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search albums…" label="Search albums" />
            <Select label="Category" value={category} onChange={(v) => { setCategory(v); setPage(1); }} options={[{ value: '', label: 'All categories' }, ...categories.map((c) => ({ value: c, label: categoryText(c) }))]} />
            {filtersOn && <Button variant="ghost" className="px-3" onClick={reset}>Clear</Button>}
          </div>
        </Toolbar>

        <DataState
          loading={loading}
          error={error}
          isEmpty={rows.length === 0}
          onRetry={reload}
          skeleton={<SkeletonCards count={6} columns="sm:grid-cols-2 xl:grid-cols-3" withImage />}
          empty={albums.length
            ? { message: 'No albums match these filters.', actionLabel: 'Clear filters', onAction: reset }
            : { message: 'No albums yet. Create one for an event, a class or the community.', actionLabel: 'New album', onAction: () => navigate('/admin/gallery/new') }}
        >
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((a) => (
              <article key={a.id} className="group flex flex-col rounded-3xl bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-shadow hover:shadow-[0_8px_24px_rgba(16,24,40,0.08)]">
                <Link to={`/admin/gallery/${a.id}`} tabIndex={-1} aria-hidden="true" className="block h-52 overflow-hidden rounded-2xl bg-gray-100"><AlbumPicture album={a} /></Link>
                <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-[17px] font-medium text-gray-900"><Link to={`/admin/gallery/${a.id}`} className="outline-none hover:text-[#004fa2] focus-visible:underline">{a.title}</Link></h2>
                      <p className="mt-0.5 truncate text-sm text-gray-500">{photoCount(photosOf(a).length)} · {categoryText(a.category)}</p>
                    </div>
                    <div className="-mr-1 -mt-1"><ActionsMenu items={menu(a)} label={`Actions for ${a.title}`} /></div>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <Pill config={ALBUM_STATUS[a.status] || ALBUM_STATUS.draft} />
                    <span className="text-xs text-gray-500">{timeAgo(a.createdAt)}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-5"><Pager page={current} total={rows.length} perPage={PER_PAGE} onPage={setPage} /></div>
        </DataState>
      </div>
    </AdminLayout>
  );
};

export default GalleryManagementPage;
