/** Logo, colour and footer used by every email (super admin, C-105). */
import React, { useCallback, useEffect, useState } from 'react';
import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Button, Dialog } from '../ui/AdminKit';
import { DataState, SkeletonForm } from '../../states';
import emailWordingService from '../../../services/emailWordingService';

const FIELDS = [
  ['companyName', 'Company name'], ['tagline', 'Tagline'], ['logoUrl', 'Logo address', 'A PNG or JPG on your website, about 220 × 96.'],
  ['websiteUrl', 'Website'], ['address', 'Address'], ['phone', 'Phone'], ['email', 'Contact email'],
];
const input = (bad) => `mt-1.5 w-full rounded-2xl border px-4 py-2.5 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20 ${bad ? 'border-red-300' : 'border-gray-200'}`;

const EmailBrandDialog = ({ onClose, onSaved }) => {
  const [form, setForm] = useState(null);
  const [original, setOriginal] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const data = await emailWordingService.getBrand();
      setForm(data.brand);
      setOriginal(data.original);
    } catch (err) { setLoadError(err); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: '' })); };
  const setSocial = (i, key, value) => set('socials', form.socials.map((s, k) => (k === i ? { ...s, [key]: value } : s)));
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setSaveError('');
    try {
      await emailWordingService.saveBrand(form);
      onSaved();
      onClose();
    } catch (err) {
      setErrors(err?.response?.data?.error?.details || {});
      setSaveError(err?.userMessage || "Couldn't save the brand. Please try again.");
    } finally { setBusy(false); }
  };

  return (
    <Dialog open onClose={busy ? () => {} : onClose} labelledBy="brand-title" size="lg">
      <form onSubmit={save} noValidate>
        <div className="p-6 sm:p-7">
          <h2 id="brand-title" className="pr-10 text-2xl font-medium text-gray-900">Email brand</h2>
          <p className="mt-1 text-sm text-gray-500">The logo, colour and footer on every email. Name, phone, address and social links follow Settings unless you change them here.</p>
          <div className="mt-6">
            <DataState loading={!form && !loadError} error={loadError} isEmpty={!form} onRetry={load} skeleton={<SkeletonForm />}>
              {() => (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="brand-color" className="text-sm font-medium text-gray-900">Main colour</label>
                    <div className="flex gap-2">
                      <input type="color" aria-label="Pick the main colour" value={/^#[0-9a-f]{6}$/i.test(form.primaryColor) ? form.primaryColor : '#004fa2'} onChange={(e) => set('primaryColor', e.target.value)} className="mt-1.5 h-[42px] w-14 cursor-pointer rounded-xl border border-gray-200 bg-white p-1" />
                      <input id="brand-color" value={form.primaryColor} onChange={(e) => set('primaryColor', e.target.value)} className={input(errors.primaryColor)} />
                    </div>
                    {errors.primaryColor && <p className="mt-1 text-xs text-red-600">{errors.primaryColor}</p>}
                  </div>
                  {FIELDS.map(([key, label, hint]) => (
                    <div key={key} className={key === 'tagline' || key === 'logoUrl' ? 'sm:col-span-2' : ''}>
                      <label htmlFor={`brand-${key}`} className="text-sm font-medium text-gray-900">{label}</label>
                      <input id={`brand-${key}`} value={form[key]} onChange={(e) => set(key, e.target.value)} aria-invalid={!!errors[key]} className={input(errors[key])} />
                      {(errors[key] || hint) && <p className={`mt-1 text-xs ${errors[key] ? 'text-red-600' : 'text-gray-400'}`}>{errors[key] || hint}</p>}
                    </div>
                  ))}
                  <fieldset className="sm:col-span-2">
                    <legend className="text-sm font-medium text-gray-900">Social links</legend>
                    <div className="mt-1.5 space-y-2">
                      {form.socials.map((s, i) => (
                        <div key={i} className="flex gap-2">
                          <input aria-label={`Name of link ${i + 1}`} value={s.label} onChange={(e) => setSocial(i, 'label', e.target.value)} placeholder="Instagram" className={`${input()} max-w-[140px]`} />
                          <input aria-label={`Address of link ${i + 1}`} value={s.url} onChange={(e) => setSocial(i, 'url', e.target.value)} placeholder="https://" className={input(errors.socials)} />
                          <button type="button" aria-label={`Remove ${s.label || `link ${i + 1}`}`} onClick={() => set('socials', form.socials.filter((_, k) => k !== i))} className="mt-1.5 flex h-[42px] w-10 shrink-0 items-center justify-center rounded-full text-gray-400 outline-none hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-300"><Trash2 size={16} aria-hidden="true" /></button>
                        </div>
                      ))}
                    </div>
                    {errors.socials && <p className="mt-1 text-xs text-red-600">{errors.socials}</p>}
                    {form.socials.length < 6 && <Button variant="ghost" icon={Plus} className="mt-2 px-3" onClick={() => set('socials', [...form.socials, { label: '', url: '' }])}>Add a link</Button>}
                  </fieldset>
                </div>
              )}
            </DataState>
          </div>
          {saveError && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{saveError}</p>}
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 p-5 sm:flex-row sm:justify-end">
          {original && <Button variant="ghost" icon={RotateCcw} disabled={busy} onClick={() => { setForm(original); setErrors({}); }} className="sm:mr-auto">Fill in the original</Button>}
          <Button onClick={onClose} disabled={busy}>Cancel</Button>
          <Button type="submit" variant="primary" loading={busy} disabled={busy || !form}>Save brand</Button>
        </div>
      </form>
    </Dialog>
  );
};

export default EmailBrandDialog;
