/**
 * One editable part of an email (TipTap, the engine inside the React Email editor). `rich` allows
 * bold, links, lists and small headings; otherwise it is a single line. Details such as the
 * person's name are chips, saved as {{firstName}}.
 */
import React, { useEffect, useRef } from 'react';
import { EditorContent, Node, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { fromEditorHtml, lineToEditorHtml, toEditorHtml } from '../../../utils/emailWording';

const Detail = Node.create({
  name: 'detail',
  group: 'inline',
  inline: true,
  atom: true,
  addOptions: () => ({ labels: {} }),
  addAttributes: () => ({ key: { default: '', parseHTML: (el) => el.getAttribute('data-detail'), renderHTML: (a) => ({ 'data-detail': a.key }) } }),
  parseHTML: () => [{ tag: 'span[data-detail]' }],
  renderHTML({ node, HTMLAttributes }) {
    return ['span', { ...HTMLAttributes, class: 'email-detail' }, this.options.labels[node.attrs.key] || node.attrs.key];
  },
  renderText: ({ node }) => `{{${node.attrs.key}}}`,
});

const off = (names) => Object.fromEntries(names.map((n) => [n, false]));
const LINE_KIT = off(['bold', 'italic', 'link', 'underline', 'strike', 'code', 'codeBlock', 'heading', 'blockquote', 'bulletList', 'orderedList', 'listItem', 'listKeymap', 'horizontalRule', 'hardBreak', 'trailingNode']);
const RICH_KIT = {
  ...off(['underline', 'strike', 'code', 'codeBlock', 'blockquote', 'horizontalRule', 'trailingNode']),
  heading: { levels: [3] },
  link: {
    openOnClick: false,
    autolink: false,
    HTMLAttributes: { target: null, rel: null },
    isAllowedUri: (url) => /^(https?:\/\/|mailto:|tel:|\{\{(unsubscribeUrl|websiteUrl)\}\}$)/i.test(url || ''),
  },
};

const WordingField = ({ value, onChange, rich = false, label, placeholders = [], onFocus, className = '', invalid = false }) => {
  const latest = useRef({ onChange, onFocus });
  useEffect(() => { latest.current = { onChange, onFocus }; });

  const editor = useEditor({
    extensions: [
      StarterKit.configure(rich ? RICH_KIT : LINE_KIT),
      Detail.configure({ labels: Object.fromEntries(placeholders.map((p) => [p.key, p.label])) }),
    ],
    content: rich ? toEditorHtml(value) : lineToEditorHtml(value),
    editorProps: {
      attributes: { role: 'textbox', 'aria-label': label, 'aria-multiline': String(rich), class: `email-field outline-none ${rich ? 'email-rich' : ''} ${className}` },
      // One line stays one line, typed or pasted
      ...(rich ? {} : {
        handleKeyDown: (_view, event) => event.key === 'Enter',
        handlePaste: (view, event) => {
          view.dispatch(view.state.tr.insertText((event.clipboardData?.getData('text/plain') || '').replace(/\s+/g, ' ')));
          return true;
        },
      }),
    },
    onUpdate: ({ editor: e }) => latest.current.onChange(rich ? fromEditorHtml(e.getHTML()) : e.getText({ blockSeparator: ' ' })),
    onFocus: ({ editor: e }) => latest.current.onFocus?.(e, rich),
  });

  return (
    <div className={`rounded-lg transition-shadow focus-within:ring-2 focus-within:ring-[#004fa2]/40 focus-within:ring-offset-4 ${invalid ? 'ring-2 ring-red-300 ring-offset-4' : 'hover:ring-1 hover:ring-[#004fa2]/30 hover:ring-offset-4'}`}>
      <EditorContent editor={editor} />
    </div>
  );
};

export default WordingField;
