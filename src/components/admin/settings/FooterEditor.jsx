/** The groups of links in the website footer (super admin, C-111). */
import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../ui/AdminKit';
import { inputClass } from './inputClass';
import { LinkRows, PageSuggestions, RowTools } from './LinkRows';
import { moveItem, swapItem } from './lists';

const MAX_GROUPS = 6;

const FooterEditor = ({ groups, onChange, errors }) => (
  <div className="space-y-4">
    <PageSuggestions />
    {errors.footer && <p role="alert" className="text-xs text-red-600">{errors.footer}</p>}
    {groups.map((group, g) => {
      const key = `footer.${g}`;
      const setGroup = (patch) => onChange(swapItem(groups, g, { ...group, ...patch }));
      const name = group.title || `group ${g + 1}`;
      return (
        <fieldset key={g} className="rounded-2xl border border-gray-200 p-4">
          <legend className="sr-only">{name}</legend>
          <div className="flex items-center gap-2">
            <input aria-label={`Title of group ${g + 1}`} value={group.title} onChange={(e) => setGroup({ title: e.target.value })} aria-invalid={!!errors[key]} placeholder="Group title" className={`${inputClass(errors[key])} min-w-0 font-medium`} />
            <RowTools name={name} index={g} count={groups.length} onMove={(a, b) => onChange(moveItem(groups, a, b))} onRemove={() => onChange(groups.filter((_, k) => k !== g))} />
          </div>
          {errors[key] && <p role="alert" className="mt-1 text-xs text-red-600">{errors[key]}</p>}
          <div className="mt-3"><LinkRows links={group.links} onChange={(links) => setGroup({ links })} errors={errors} errorKey={key} within={name} /></div>
        </fieldset>
      );
    })}
    {groups.length < MAX_GROUPS && <Button icon={Plus} onClick={() => onChange([...groups, { title: '', links: [{ label: '', path: '' }] }])}>Add a group</Button>}
  </div>
);

export default FooterEditor;
