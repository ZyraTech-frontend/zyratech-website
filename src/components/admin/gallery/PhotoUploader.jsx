/** Add photos to an album: drop or choose several, each with its own result (C-144). */
import React, { useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { Button } from '../ui/AdminKit';
import galleryService from '../../../services/galleryService';
import { fileProblem, photoCount } from '../../../utils/galleryView';

const PhotoUploader = ({ albumId, onAdded }) => {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [progress, setProgress] = useState(null); // { done, total, percent }
  const [failed, setFailed] = useState([]); // [{ file, reason, retry }]

  const upload = async (files) => {
    if (progress || !files.length) return;
    const bad = files.map((file) => ({ file, reason: fileProblem(file) })).filter((f) => f.reason);
    const good = files.filter((f) => !fileProblem(f));
    const lost = [...bad];
    let added = 0;
    for (let i = 0; i < good.length; i += 1) {
      const show = (p) => setProgress({ done: i, total: good.length, percent: Math.round(((i + (p || 0) / 100) / good.length) * 100) });
      show(0);
      try {
        await galleryService.uploadImageToAlbum(albumId, good[i], '', '', show);
        added += 1;
      } catch (err) {
        lost.push({ file: good[i], reason: err.userMessage || "Didn't upload", retry: true });
      }
    }
    setProgress(null);
    setFailed(lost);
    if (added) onAdded(added);
  };
  const again = failed.filter((f) => f.retry);

  return (
    <div>
      <div
        onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) { e.preventDefault(); setOver(true); } }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload([...e.dataTransfer.files]); }}
        className={`flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed px-6 py-8 text-center transition-colors ${over ? 'border-[#004fa2] bg-[#004fa2]/5' : 'border-gray-200 bg-white'}`}
      >
        {progress ? (
          <div className="w-full max-w-sm" role="status">
            <p className="text-sm font-medium text-gray-900">Uploading {progress.done + 1} of {progress.total}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-[#004fa2] transition-all" style={{ width: `${progress.percent}%` }} /></div>
            <p className="mt-2 text-xs text-gray-500">Keep this page open until it finishes.</p>
          </div>
        ) : (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#004fa2]/10 text-[#004fa2]"><ImagePlus size={22} aria-hidden="true" /></span>
            <div>
              <p className="font-medium text-gray-900">Drop photos here</p>
              <p className="mt-1 text-sm text-gray-500">JPG, PNG, WebP or GIF, up to 10 MB each</p>
            </div>
            <Button variant="primary" onClick={() => input.current?.click()}>Choose photos</Button>
          </>
        )}
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" aria-label="Choose photos" className="sr-only" tabIndex={-1} onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; upload(files); }} />
      </div>
      {failed.length > 0 && (
        <div role="alert" className="mt-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800">
          <div className="flex items-start justify-between gap-3">
            <p className="font-medium">{photoCount(failed.length)} not added</p>
            <button type="button" aria-label="Close" onClick={() => setFailed([])} className="rounded-full p-1 hover:bg-red-100"><X size={15} aria-hidden="true" /></button>
          </div>
          <ul className="mt-1 space-y-0.5">{failed.map((f, i) => <li key={i} className="break-words">{f.file.name}: {f.reason}</li>)}</ul>
          {again.length > 0 && <Button className="mt-3" onClick={() => upload(again.map((f) => f.file))}>Try {again.length === 1 ? 'it' : 'them'} again</Button>}
        </div>
      )}
    </div>
  );
};

export default PhotoUploader;
