/** A list of links that can be renamed, moved and removed. Used by the footer and menu editors. */
import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/AdminKit';
import { inputClass } from './inputClass';
import { moveItem, swapItem } from './lists';

const MAX_LINKS = 8;
const PAGES = ['/', '/about', '/about#team', '/impact', '/training', '/training/programs', '/projects', '/our-services', '/collaboration-models', '/partner', '/jobs', '/work-with-us', '/quality-assurance', '/blog', '/gallery', '/faq', '/contact'];

/** Suggestions while typing an address; show it once on the page. */
export const PageSuggestions = () => <datalist id="site-pages">{PAGES.map((p) => <option key={p} value={p} />)}</datalist>;

export const IconButton = ({ label, icon: Icon, danger, ...rest }) => (
  <button type="button" aria-label={label} title={label} {...rest} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 outline-none focus-visible:ring-2 disabled:opacity-30 ${danger ? 'hover:text-red-600 focus-visible:ring-red-300' : 'hover:text-[#004fa2] focus-visible:ring-[#004fa2]/30'}`}>
    <Icon size={16} aria-hidden="true" />
  </button>
);

export const RowTools = ({ name, index, count, onMove, onRemove }) => (
  <div className="flex shrink-0">
    <IconButton label={`Move ${name} up`} icon={ArrowUp} disabled={index === 0} onClick={() => onMove(index, index - 1)} />
    <IconButton label={`Move ${name} down`} icon={ArrowDown} disabled={index === count - 1} onClick={() => onMove(index, index + 1)} />
    <IconButton label={`Remove ${name}`} icon={Trash2} danger disabled={count === 1} onClick={onRemove} />
  </div>
);

/** errors are filed under `${errorKey}.${position}` */
export const LinkRows = ({ links, onChange, errors, errorKey, within }) => (
  <>
    <ul className="space-y-3 sm:space-y-2">
      {links.map((link, n) => {
        const bad = errors[`${errorKey}.${n}`];
        const setLink = (patch) => onChange(swapItem(links, n, { ...link, ...patch }));
        return (
          <li key={n}>
            <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
              <input aria-label={`Name of link ${n + 1} in ${within}`} value={link.label} onChange={(e) => setLink({ label: e.target.value })} aria-invalid={!!bad} placeholder="Our story" className={`${inputClass(bad)} min-w-0 sm:w-2/5`} />
              <input aria-label={`Address of link ${n + 1} in ${within}`} list="site-pages" value={link.path} onChange={(e) => setLink({ path: e.target.value })} aria-invalid={!!bad} placeholder="/about or https://" className={`${inputClass(bad)} w-auto! min-w-0 flex-1`} />
              <RowTools name={link.label || `link ${n + 1}`} index={n} count={links.length} onMove={(a, b) => onChange(moveItem(links, a, b))} onRemove={() => onChange(links.filter((_, k) => k !== n))} />
            </div>
            {bad && <p role="alert" className="mt-1 text-xs text-red-600">{bad}</p>}
          </li>
        );
      })}
    </ul>
    {links.length < MAX_LINKS && <Button variant="ghost" icon={Plus} className="mt-2 px-3" onClick={() => onChange([...links, { label: '', path: '' }])}>Add a link</Button>}
  </>
);
