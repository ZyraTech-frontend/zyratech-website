/** Small form pieces shared by the website-details tabs in Settings (C-111). */
import React, { useId, useRef, useState } from 'react';
import { ImageUp, RotateCcw } from 'lucide-react';
import { Button } from '../ui/AdminKit';
import { inputClass } from './inputClass';
import settingsService from '../../../services/settingsService';

export const Panel = ({ title, text, children }) => (
  <section className="rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:p-7">
    <h2 className="text-lg font-medium text-gray-900">{title}</h2>
    {text && <p className="mt-1 text-sm text-gray-500">{text}</p>}
    <div className="mt-5">{children}</div>
  </section>
);

export const TextField = ({ label, value, onChange, error, hint, wide, as: Tag = 'input', ...rest }) => {
  const id = useId();
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="text-sm font-medium text-gray-900">{label}</label>
      <Tag id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} className={`mt-1.5 ${inputClass(error)}`} {...rest} />
      {(error || hint) && <p id={`${id}-note`} className={`mt-1 text-xs ${error ? 'text-red-600' : 'text-gray-500'}`}>{error || hint}</p>}
    </div>
  );
};

/** Shows the picture in use, uploads a new one, or goes back to the one built into the website. */
export const ImageField = ({ label, value, builtIn, onChange, error, hint, round, cover, upload: send = settingsService.uploadImage }) => {
  const file = useRef(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const upload = async (e) => {
    const picked = e.target.files?.[0];
    e.target.value = '';
    if (!picked) return;
    setBusy(true);
    setProblem('');
    try { onChange(await send(picked)); } catch (err) {
      setProblem(err?.userMessage || (!err?.response && err?.message) || "Couldn't upload the image. Please try again.");
    } finally { setBusy(false); }
  };

  return (
    <div className="sm:col-span-2">
      <p className="text-sm font-medium text-gray-900">{label}</p>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        {!(value || builtIn) && <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-dashed border-gray-300 text-xs text-gray-500">No picture</span>}
        {(value || builtIn) && <img src={value || builtIn} alt={`${label} in use`} className={`h-24 w-24 shrink-0 border border-gray-200 bg-white ${round ? 'rounded-full object-cover' : cover ? 'rounded-2xl object-cover' : 'rounded-2xl object-contain p-2'}`} />}
        <div className="flex flex-wrap gap-2">
          <Button icon={ImageUp} loading={busy} disabled={busy} onClick={() => file.current?.click()}>Upload a new one</Button>
          {value && <Button variant="ghost" icon={RotateCcw} disabled={busy} onClick={() => onChange('')}>{builtIn ? 'Use the original' : 'Remove'}</Button>}
        </div>
        <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" onChange={upload} className="hidden" aria-label={`${label} file`} />
      </div>
      {(problem || error || hint) && <p role={problem || error ? 'alert' : undefined} className={`mt-2 text-xs ${problem || error ? 'text-red-600' : 'text-gray-500'}`}>{problem || error || hint}</p>}
    </div>
  );
};
