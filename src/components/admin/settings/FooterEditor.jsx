/** The groups of links in the website footer (super admin, C-111). */
import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/AdminKit';
import { inputClass } from './inputClass';

const MAX_GROUPS = 6;
const MAX_LINKS = 8;
const PAGES = ['/', '/about', '/about#team', '/impact', '/training', '/training/programs', '/projects', '/our-services', '/partner', '/jobs', '/work-with-us', '/quality-assurance', '/blog', '/gallery', '/faq', '/contact'];

const move = (list, from, to) => { const next = [...list]; next.splice(to, 0, ...next.splice(from, 1)); return next; };
const swapIn = (list, i, value) => list.map((x, k) => (k === i ? value : x));

const IconButton = ({ label, icon: Icon, danger, ...rest }) => (
  <button type="button" aria-label={label} title={label} {...rest} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 outline-none focus-visible:ring-2 disabled:opacity-30 ${danger ? 'hover:text-red-600 focus-visible:ring-red-300' : 'hover:text-[#004fa2] focus-visible:ring-[#004fa2]/30'}`}>
    <Icon size={16} aria-hidden="true" />
  </button>
);

const Tools = ({ name, index, count, onMove, onRemove }) => (
  <div className="flex shrink-0">
    <IconButton label={`Move ${name} up`} icon={ArrowUp} disabled={index === 0} onClick={() => onMove(index, index - 1)} />
    <IconButton label={`Move ${name} down`} icon={ArrowDown} disabled={index === count - 1} onClick={() => onMove(index, index + 1)} />
    <IconButton label={`Remove ${name}`} icon={Trash2} danger disabled={count === 1} onClick={onRemove} />
  </div>
);

const FooterEditor = ({ groups, onChange, errors }) => (
  <div className="space-y-4">
    <datalist id="site-pages">{PAGES.map((p) => <option key={p} value={p} />)}</datalist>
    {errors.footer && <p role="alert" className="text-xs text-red-600">{errors.footer}</p>}
    {groups.map((group, g) => {
      const setGroup = (patch) => onChange(swapIn(groups, g, { ...group, ...patch }));
      const setLinks = (links) => setGroup({ links });
      const name = group.title || `group ${g + 1}`;
      return (
        <fieldset key={g} className="rounded-2xl border border-gray-200 p-4">
          <legend className="sr-only">{name}</legend>
          <div className="flex items-center gap-2">
            <input aria-label={`Title of group ${g + 1}`} value={group.title} onChange={(e) => setGroup({ title: e.target.value })} aria-invalid={!!errors[`footer.${g}`]} placeholder="Group title" className={`${inputClass(errors[`footer.${g}`])} min-w-0 font-medium`} />
            <Tools name={name} index={g} count={groups.length} onMove={(a, b) => onChange(move(groups, a, b))} onRemove={() => onChange(groups.filter((_, k) => k !== g))} />
          </div>
          {errors[`footer.${g}`] && <p role="alert" className="mt-1 text-xs text-red-600">{errors[`footer.${g}`]}</p>}
          <ul className="mt-3 space-y-3 sm:space-y-2">
            {group.links.map((link, n) => {
              const bad = errors[`footer.${g}.${n}`];
              const setLink = (patch) => setLinks(swapIn(group.links, n, { ...link, ...patch }));
              const linkName = link.label || `link ${n + 1}`;
              return (
                <li key={n}>
                  <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                    <input aria-label={`Name of link ${n + 1} in ${name}`} value={link.label} onChange={(e) => setLink({ label: e.target.value })} aria-invalid={!!bad} placeholder="Our story" className={`${inputClass(bad)} min-w-0 sm:w-2/5`} />
                    <input aria-label={`Address of link ${n + 1} in ${name}`} list="site-pages" value={link.path} onChange={(e) => setLink({ path: e.target.value })} aria-invalid={!!bad} placeholder="/about or https://" className={`${inputClass(bad)} w-auto! min-w-0 flex-1`} />
                    <Tools name={linkName} index={n} count={group.links.length} onMove={(a, b) => setLinks(move(group.links, a, b))} onRemove={() => setLinks(group.links.filter((_, k) => k !== n))} />
                  </div>
                  {bad && <p role="alert" className="mt-1 text-xs text-red-600">{bad}</p>}
                </li>
              );
            })}
          </ul>
          {group.links.length < MAX_LINKS && <Button variant="ghost" icon={Plus} className="mt-2 px-3" onClick={() => setLinks([...group.links, { label: '', path: '' }])}>Add a link</Button>}
        </fieldset>
      );
    })}
    {groups.length < MAX_GROUPS && <Button icon={Plus} onClick={() => onChange([...groups, { title: '', links: [{ label: '', path: '' }] }])}>Add a group</Button>}
  </div>
);

export default FooterEditor;
