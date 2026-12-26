/**
 * One album (admin) - C-144: its photos and its details on one page (/admin/gallery/:id), and "New album"
 * (/admin/gallery/new), which opens the album after it is created so photos can be added straight away.
 * Five states: loading (delayed skeleton), empty, error (Try again), populated, offline (global banner).
 */
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ExternalLink, EyeOff, Globe, Star, Trash2, ZoomIn,
} from 'lucide-react';
import { addNotification, openConfirmDialog } from '../../../store/slices/uiSlice';
import AdminLayout from '../../../components/admin/layout/AdminLayout';
import ActivityPanel from '../../../components/admin/common/ActivityPanel';
import PhotoUploader from '../../../components/admin/gallery/PhotoUploader';
import galleryService from '../../../services/galleryService';
import { DelayedSkeleton, ErrorState, SkeletonDetail } from '../../../components/states';
import { ActionsMenu, BackLink, Button, Dialog, PageHeader, Pill } from '../../../components/admin/ui/AdminKit';
import { ALBUM_STATUS, CATEGORIES, categoryText, coverOf, moved, photoCount } from '../../../utils/galleryView';

const FIELD = 'mt-2 w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20';

const DetailsForm = ({ album, onSaved, submitLabel }) => {
  const [form, setForm] = useState({ title: album?.title || '', category: album?.category || 'events', description: album?.description || '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors({}); };
  const options = [...new Set([...CATEGORIES, form.category])];

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setErrors({ title: 'Give the album a name' }); return; }
    setBusy(true);
    try {
      const data = { title: form.title.trim(), category: form.category, description: form.description.trim() };
      const saved = album ? await galleryService.updateAlbum(album.id, data) : await galleryService.createAlbum(data);
      onSaved(saved, data);
    } catch (err) {
      setErrors({ save: err.userMessage || "Couldn't save the album. Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} noValidate className="space-y-4 rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-6">
      <h2 className="text-lg font-medium text-gray-900">Album details</h2>
      <div>
        <label htmlFor="album-title" className="text-sm font-medium text-gray-900">Album name</label>
        <input id="album-title" value={form.title} onChange={set('title')} maxLength={150} aria-invalid={!!errors.title} aria-describedby={errors.title ? 'album-title-error' : undefined} className={FIELD} />
        {errors.title && <p id="album-title-error" className="mt-1 text-xs text-red-600">{errors.title}</p>}
      </div>
      <div>
        <label htmlFor="album-category" className="text-sm font-medium text-gray-900">Category</label>
        <select id="album-category" value={form.category} onChange={set('category')} className={FIELD}>{options.map((c) => <option key={c} value={c}>{categoryText(c)}</option>)}</select>
      </div>
      <div>
        <label htmlFor="album-description" className="text-sm font-medium text-gray-900">Description <span className="font-normal text-gray-500">· optional</span></label>
        <textarea id="album-description" rows={4} value={form.description} onChange={set('description')} maxLength={1000} className={`${FIELD} leading-relaxed`} />
      </div>
      {errors.save && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{errors.save}</p>}
      <Button type="submit" variant="primary" loading={busy} disabled={busy} className="w-full">{submitLabel}</Button>
    </form>
  );
};

const NewAlbum = () => {
  const navigate = useNavigate();
  return (
    <AdminLayout>
      <PageHeader back={<BackLink to="/admin/gallery" label="Gallery" />} title="New album" subtitle="Name it first. You add the photos next, and it stays hidden until you put it on the website." />
      <div className="max-w-xl pb-8"><DetailsForm submitLabel="Create and add photos" onSaved={(a) => navigate(`/admin/gallery/${a.id}`, { replace: true })} /></div>
    </AdminLayout>
  );
};

const AlbumPage = ({ id }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [album, setAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(null); // index of the photo shown large
  const [dragging, setDragging] = useState(null);
  const say = (type, message) => dispatch(addNotification({ type, message }));

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await galleryService.getAlbum(id);
      setAlbum(data);
      setPhotos(data.media || []);
    } catch (err) { setError(err); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const cover = album && coverOf({ ...album, media: photos });
  const change = async (fields, done) => {
    setSaving(true);
    try {
      const saved = await galleryService.changeAlbum(id, fields);
      setAlbum((a) => ({ ...a, status: saved.status, coverImageUrl: saved.coverImageUrl }));
      if (done) say('success', done);
    } catch (err) { say('error', err.userMessage || "Couldn't save the change. Please try again."); } finally { setSaving(false); }
  };

  const reorder = async (from, to) => {
    const next = moved(photos, from, to);
    if (next === photos) return;
    const before = photos;
    setPhotos(next);
    try { await galleryService.reorderPhotos(id, next.map((p) => p.id)); } catch (err) {
      setPhotos(before);
      say('error', err.userMessage || "Couldn't save the new order. Please try again.");
    }
  };

  const removePhoto = (photo) => dispatch(openConfirmDialog({
    title: 'Delete photo',
    message: "Delete this photo from the album? This can't be undone.",
    confirmText: 'Delete',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await galleryService.deleteImage(photo.id);
        const left = photos.filter((p) => p.id !== photo.id);
        setPhotos(left);
        setOpen(null);
        say('success', 'Photo deleted');
        if (photo.url === album.coverImageUrl && left.length) await change({ coverMediaId: left[0].id });
      } catch (err) { say('error', err.userMessage || "Couldn't delete the photo. Please try again."); }
    },
  }));

  const removeAlbum = () => dispatch(openConfirmDialog({
    title: 'Delete album',
    message: `Delete "${album.title}" and its ${photoCount(photos.length)}? This can't be undone.`,
    confirmText: 'Delete',
    isDangerous: true,
    onConfirm: async () => {
      try {
        await galleryService.deleteAlbum(id);
        say('success', 'Album deleted');
        navigate('/admin/gallery');
      } catch (err) { say('error', err.userMessage || "Couldn't delete the album. Please try again."); }
    },
  }));

  const menu = (p, i) => [
    { label: 'See it large', icon: ZoomIn, onClick: () => setOpen(i) },
    p.type !== 'video' && p.url !== cover && { label: 'Use as cover', icon: Star, onClick: () => change({ coverMediaId: p.id }, 'Cover changed') },
    i > 0 && { label: 'Move earlier', icon: ArrowLeft, onClick: () => reorder(i, i - 1) },
    i < photos.length - 1 && { label: 'Move later', icon: ArrowRight, onClick: () => reorder(i, i + 1) },
    { label: 'Delete', icon: Trash2, danger: true, onClick: () => removePhoto(p) },
  ];

  const back = <BackLink to="/admin/gallery" label="Gallery" />;
  if (error || !album) {
    return (
      <AdminLayout>
        <PageHeader back={back} title="Album" />
        <div className="max-w-[1480px] pb-8">{error ? <div className="rounded-3xl bg-white"><ErrorState error={error} onRetry={load} /></div> : <DelayedSkeleton><SkeletonDetail /></DelayedSkeleton>}</div>
      </AdminLayout>
    );
  }
  const live = album.status === 'published';
  const large = open === null ? null : photos[open];

  return (
    <AdminLayout>
      <PageHeader
        back={back}
        eyebrow={<Pill config={ALBUM_STATUS[album.status] || ALBUM_STATUS.draft} />}
        title={album.title}
        subtitle={`${photoCount(photos.length)} · ${categoryText(album.category)}`}
        actions={(
          <>
            {live && <Button icon={ExternalLink} onClick={() => window.open(`/gallery/album/${id}`, '_blank', 'noopener')}>See on website</Button>}
            {live
              ? <Button icon={EyeOff} loading={saving} disabled={saving} onClick={() => change({ status: 'draft' }, 'Hidden from the website')}>Hide from website</Button>
              : <Button variant="primary" icon={Globe} loading={saving} disabled={saving || photos.length === 0} title={photos.length ? undefined : 'Add a photo first'} onClick={() => change({ status: 'published' }, 'The album is on the website')}>Put on website</Button>}
          </>
        )}
      />
      <div className="grid max-w-[1480px] items-start gap-5 pb-8 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <PhotoUploader albumId={id} onAdded={(n) => { say('success', `${photoCount(n)} added`); load(); }} />
          {photos.length > 0 && (
            <section aria-label="Photos" className="rounded-3xl bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-5">
              <p className="mb-4 text-sm text-gray-500">Visitors see the photos in this order. Drag one to move it.</p>
              <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
                {photos.map((p, i) => (
                  <li
                    key={p.id}
                    draggable
                    onDragStart={(e) => { setDragging(i); e.dataTransfer.effectAllowed = 'move'; }}
                    onDragOver={(e) => { if (dragging !== null) e.preventDefault(); }}
                    onDrop={(e) => { e.preventDefault(); if (dragging !== null) reorder(dragging, i); setDragging(null); }}
                    onDragEnd={() => setDragging(null)}
                    className={`relative ${dragging === i ? 'opacity-40' : ''}`}
                  >
                    <button type="button" onClick={() => setOpen(i)} aria-label={`See photo ${i + 1} large`} className="block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-gray-100 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]">
                      {p.type === 'video' ? <video src={p.url} muted preload="metadata" className="h-full w-full object-cover" /> : <img src={p.url} alt={p.title || ''} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover" />}
                    </button>
                    {p.url === cover && <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-gray-900 shadow-sm"><Star size={12} className="fill-amber-400 text-amber-400" aria-hidden="true" />Cover</span>}
                    <div className="absolute right-2 top-2 rounded-full bg-white shadow-sm"><ActionsMenu items={menu(p, i)} label={`Actions for photo ${i + 1}`} /></div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <aside className="space-y-5 xl:col-span-4">
          <DetailsForm key={album.id} album={album} submitLabel="Save details" onSaved={(saved, data) => { setAlbum((a) => ({ ...a, ...data })); say('success', 'Album saved'); }} />
          <ActivityPanel entity="GalleryAlbum" entityId={id} />
          <Button variant="danger" icon={Trash2} className="w-full" onClick={removeAlbum}>Delete album</Button>
        </aside>
      </div>

      <Dialog open={!!large} onClose={() => setOpen(null)} labelledBy="photo-large" size="lg">
        {large && (
          <div className="p-4 sm:p-5">
            <h2 id="photo-large" className="mb-4 pr-12 text-sm font-medium text-gray-900">Photo {open + 1} of {photos.length}</h2>
            {large.type === 'video' ? <video src={large.url} controls className="max-h-[65vh] w-full rounded-2xl bg-gray-100" /> : <img src={large.url} alt={large.title || `Photo ${open + 1}`} className="max-h-[65vh] w-full rounded-2xl bg-gray-100 object-contain" />}
            <div className="mt-4 flex justify-between gap-2">
              <Button icon={ChevronLeft} disabled={open === 0} onClick={() => setOpen(open - 1)}>Before</Button>
              <Button disabled={open === photos.length - 1} onClick={() => setOpen(open + 1)}>Next <ChevronRight size={16} aria-hidden="true" /></Button>
            </div>
          </div>
        )}
      </Dialog>
    </AdminLayout>
  );
};

const AlbumFormPage = () => {
  const { id } = useParams();
  return id ? <AlbumPage key={id} id={id} /> : <NewAlbum />;
};

export default AlbumFormPage;
