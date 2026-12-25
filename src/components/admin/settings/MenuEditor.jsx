/**
 * The website's top menu (super admin, C-112). One row per item; its details open underneath.
 * Layout reference: "Dropdown navigation" (Dribbble).
 */
import React, { useState } from 'react';
import { ChevronDown, Eye, EyeOff, Plus } from 'lucide-react';
import { Button } from '../ui/AdminKit';
import { BUILT_IN_MENU_PICTURE } from '../../../utils/siteDetails';
import { ImageField, TextField } from './fields';
import { inputClass } from './inputClass';
import { IconButton, LinkRows, PageSuggestions, RowTools } from './LinkRows';
import { moveItem, swapItem } from './lists';

const MAX_ITEMS = 12;
const TYPES = [
  ['link', 'Opens a page'], ['button', 'Blue button that opens a page'],
  ['list', 'Opens a list of links'], ['panel', 'Opens links with a picture'],
];
const summary = (item) => (item.type === 'list' || item.type === 'panel' ? item.links.map((l) => l.label).filter(Boolean).join(', ') : item.path);

const MenuEditor = ({ items, onChange, errors, fits }) => {
  const [openItem, setOpenItem] = useState(null);
  const move = (from, to) => { onChange(moveItem(items, from, to)); setOpenItem((o) => (o === from ? to : o === to ? from : o)); };
  const remove = (i) => { onChange(items.filter((_, k) => k !== i)); setOpenItem(null); };

  return (
    <div className="space-y-3">
      <PageSuggestions />
      {errors.menu && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{errors.menu}</p>}
      {!fits && <p role="status" className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-800">These names don't fit on one line, so computers will show the phone menu button instead. Shorten or hide some.</p>}
      {items.map((item, i) => {
        const key = `menu.${i}`;
        const wrong = Object.keys(errors).some((k) => k === key || k.startsWith(`${key}.`));
        const open = openItem === i || wrong; // a mistake is never hidden
        const name = item.label || `item ${i + 1}`;
        const set = (patch) => onChange(swapItem(items, i, { ...item, ...patch }));
        const setType = (type) => {
          const opens = type === 'list' || type === 'panel';
          set({ type, ...(opens && !item.links.length && { links: [{ label: '', path: '' }] }), ...(type === 'panel' && !item.heading && { heading: item.label }) });
        };
        return (
          <div key={i} role="group" aria-label={name} className={`rounded-2xl border ${wrong ? 'border-red-300' : 'border-gray-200'} p-2 pl-4`}>
            <div className="flex flex-wrap items-center gap-x-2">
              <button type="button" aria-expanded={open} onClick={() => setOpenItem(openItem === i ? null : i)} className="flex min-w-0 flex-1 basis-40 items-center gap-2 rounded-xl py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/30">
                <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-gray-400 transition-transform ${open ? '' : '-rotate-90'}`} />
                <span className="min-w-0">
                  <span className={`block truncate text-sm font-medium ${item.hidden ? 'text-gray-400' : 'text-gray-900'}`}>{item.label || 'New item'}{item.hidden && ' · hidden'}</span>
                  <span className="block truncate text-xs text-gray-500">{summary(item) || 'Not set yet'}</span>
                </span>
              </button>
              <div className="flex shrink-0">
                <IconButton label={item.hidden ? `Show ${name}` : `Hide ${name}`} icon={item.hidden ? EyeOff : Eye} onClick={() => set({ hidden: !item.hidden })} />
                <RowTools name={name} index={i} count={items.length} onMove={move} onRemove={() => remove(i)} />
              </div>
            </div>
            {open && (
              <div className="grid gap-4 pb-3 pr-2 pt-3 sm:grid-cols-2">
                <TextField label="Name" value={item.label} onChange={(label) => set({ label })} maxLength={24} />
                <div>
                  <label htmlFor={`menu-type-${i}`} className="text-sm font-medium text-gray-900">What it does</label>
                  <select id={`menu-type-${i}`} value={item.type} onChange={(e) => setType(e.target.value)} className={`mt-1.5 ${inputClass()}`}>
                    {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </div>
                {(item.type === 'link' || item.type === 'button') && <TextField label="Page" wide list="site-pages" placeholder="/about or https://" value={item.path} onChange={(path) => set({ path })} />}
                {item.type === 'panel' && (
                  <>
                    <TextField label="Heading" wide value={item.heading} onChange={(heading) => set({ heading })} maxLength={40} />
                    <ImageField label="Picture" value={item.imageUrl} builtIn={BUILT_IN_MENU_PICTURE} onChange={(imageUrl) => set({ imageUrl })} cover />
                  </>
                )}
                {errors[key] && <p role="alert" className="text-xs text-red-600 sm:col-span-2">{errors[key]}</p>}
                {(item.type === 'list' || item.type === 'panel') && (
                  <div className="min-w-0 sm:col-span-2">
                    <p className="mb-2 text-sm font-medium text-gray-900">Links</p>
                    <LinkRows links={item.links} onChange={(links) => set({ links })} errors={errors} errorKey={key} within={name} />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
      {items.length < MAX_ITEMS && <Button icon={Plus} onClick={() => { onChange([...items, { label: '', type: 'link', hidden: false, path: '', links: [], heading: '', imageUrl: '' }]); setOpenItem(items.length); }}>Add an item</Button>}
    </div>
  );
};

export default MenuEditor;
