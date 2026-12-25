/** Formatting and "insert a detail" for the part of the email being edited. */
import React, { useState } from 'react';
import { useEditorState } from '@tiptap/react';
import { Bold, Heading, Italic, Link2, List, ListOrdered, Redo2, Undo2, Unlink } from 'lucide-react';
import { Button, Dialog } from '../ui/AdminKit';
import { toLink } from '../../../utils/emailWording';

const EmailToolbar = ({ editor, rich, placeholders }) => {
  const [linkOpen, setLinkOpen] = useState(false);
  const [address, setAddress] = useState('');
  const [linkError, setLinkError] = useState('');
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => (e ? {
      bold: rich && e.isActive('bold'), italic: rich && e.isActive('italic'), h3: rich && e.isActive('heading'), ul: rich && e.isActive('bulletList'), ol: rich && e.isActive('orderedList'), link: rich && e.isActive('link'),
      undo: e.can().undo(), redo: e.can().redo(), empty: e.state.selection.empty,
    } : {}),
  }) || {};
  const run = (fn) => () => fn(editor.chain().focus()).run();

  const openLink = () => { setAddress(editor.getAttributes('link').href || ''); setLinkError(''); setLinkOpen(true); };
  const saveLink = (e) => {
    e.preventDefault();
    const href = toLink(address);
    if (!href) { setLinkError('Enter a web address, for example zyratechhub.com/training'); return; }
    const chain = editor.chain().focus().extendMarkRange('link');
    if (on.empty && !on.link) chain.insertContent({ type: 'text', text: address.trim(), marks: [{ type: 'link', attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    setLinkOpen(false);
  };

  const tool = (label, Icon, active, action, disabled) => (
    <button
      key={label}
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active === undefined ? undefined : !!active}
      disabled={!editor || disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={action}
      className={`flex h-9 w-8 sm:w-9 items-center justify-center rounded-full outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 disabled:cursor-not-allowed disabled:opacity-35 ${active ? 'bg-[#004fa2] text-white' : 'text-gray-600 hover:bg-gray-100'}`}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 rounded-3xl bg-white p-1.5 sm:gap-1 sm:rounded-full shadow-[0_1px_2px_rgba(16,24,40,0.04)] ring-1 ring-gray-200">
      {tool('Bold', Bold, on.bold, run((c) => c.toggleBold()), !rich)}
      {tool('Italic', Italic, on.italic, run((c) => c.toggleItalic()), !rich)}
      {tool('Small heading', Heading, on.h3, run((c) => c.toggleHeading({ level: 3 })), !rich)}
      {tool('Bullet list', List, on.ul, run((c) => c.toggleBulletList()), !rich)}
      {tool('Numbered list', ListOrdered, on.ol, run((c) => c.toggleOrderedList()), !rich)}
      {tool('Link', Link2, on.link, openLink, !rich)}
      {on.link && tool('Remove link', Unlink, undefined, run((c) => c.extendMarkRange('link').unsetLink()))}
      <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />
      {tool('Undo', Undo2, undefined, run((c) => c.undo()), !on.undo)}
      {tool('Redo', Redo2, undefined, run((c) => c.redo()), !on.redo)}
      <label className="w-full sm:ml-auto sm:w-auto">
        <span className="sr-only">Insert a detail</span>
        <select
          value=""
          disabled={!editor}
          onChange={(e) => editor.chain().focus().insertContent([{ type: 'detail', attrs: { key: e.target.value } }, { type: 'text', text: ' ' }]).run()}
          className="h-9 w-full sm:max-w-[190px] rounded-full border-0 bg-gray-100 pl-4 pr-8 text-sm text-gray-700 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 disabled:opacity-50"
        >
          <option value="" disabled>Insert a detail…</option>
          {placeholders.map((p) => <option key={p.key} value={p.key}>{p.label} ({p.sample.length > 24 ? `${p.sample.slice(0, 24)}…` : p.sample})</option>)}
        </select>
      </label>

      <Dialog open={linkOpen} onClose={() => setLinkOpen(false)} labelledBy="link-title">
        <form onSubmit={saveLink} noValidate>
          <div className="p-6 sm:p-7">
            <h2 id="link-title" className="pr-10 text-xl font-medium text-gray-900">Add a link</h2>
            <label htmlFor="link-address" className="mt-5 block text-sm font-medium text-gray-900">Web or email address</label>
            <input id="link-address" autoFocus value={address} onChange={(e) => { setAddress(e.target.value); setLinkError(''); }} aria-invalid={!!linkError} aria-describedby={linkError ? 'link-error' : undefined} className="mt-2 w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#004fa2] focus:ring-2 focus:ring-[#004fa2]/20" />
            {linkError && <p id="link-error" className="mt-1.5 text-sm text-red-600">{linkError}</p>}
          </div>
          <div className="flex justify-end gap-2 border-t border-gray-100 p-5">
            <Button onClick={() => setLinkOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Add link</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default EmailToolbar;
