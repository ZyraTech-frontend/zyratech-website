/** A list of small cards (milestones, questions, steps) that can be changed, moved and removed. */
import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../ui/AdminKit';
import { TextField } from './fields';
import { RowTools } from './LinkRows';
import { moveItem, swapItem } from './lists';

/**
 * fields: [[name, label, input options]]. Messages are filed under `${errorKey}.${position}.${field}`.
 * fixed: the page needs exactly these cards, so they can only be reworded.
 */
const ItemsEditor = ({ items, one, fields, max = 8, fixed, errors, listError, errorKey, onChange }) => (
  <div className="space-y-4">
    {listError && <p role="alert" className="text-xs text-red-600">{listError}</p>}
    {items.map((item, i) => {
      const label = item[fields.find(([f]) => f !== 'year')[0]] || `${one} ${i + 1}`;
      return (
        <fieldset key={i} className="min-w-0 rounded-2xl border border-gray-200 p-4">
          <legend className="sr-only">{label}</legend>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-sm font-medium text-gray-900">{label}</p>
            {!fixed && <RowTools name={label} index={i} count={items.length} onMove={(a, b) => onChange(moveItem(items, a, b))} onRemove={() => onChange(items.filter((_, k) => k !== i))} />}
          </div>
          <div className="grid gap-4">
            {fields.map(([field, text, extra]) => (
              <TextField key={field} label={text} value={item[field]} onChange={(v) => onChange(swapItem(items, i, { ...item, [field]: v }))} error={errors[`${errorKey}.${i}.${field}`]} {...extra} />
            ))}
          </div>
        </fieldset>
      );
    })}
    {!fixed && items.length < max && <Button icon={Plus} onClick={() => onChange([...items, Object.fromEntries(fields.map(([f]) => [f, '']))])}>Add a {one}</Button>}
  </div>
);

export default ItemsEditor;
