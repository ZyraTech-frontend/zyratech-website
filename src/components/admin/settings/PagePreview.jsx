/** Real parts of the website, shrunk to fit beside the form that edits them. Links go nowhere. */
import React, { useLayoutEffect, useRef, useState } from 'react';

const DESKTOP = 1280; // a normal computer screen, before shrinking

const PagePreview = ({ note = 'visitors see this after you save', children }) => {
  const box = useRef(null);
  const page = useRef(null);
  const [size, setSize] = useState({ scale: 1, height: undefined, width: undefined });

  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current || !page.current) return;
      const room = box.current.clientWidth;
      // The website switches layout by screen width, so on a phone show the phone version at full size
      const width = window.innerWidth >= 768 ? DESKTOP : room;
      const scale = Math.min(1, room / width);
      const height = Math.ceil(page.current.offsetHeight * scale);
      setSize((s) => (s.scale === scale && s.height === height && s.width === width ? s : { scale, height, width }));
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const watch = new ResizeObserver(fit);
    watch.observe(box.current);
    watch.observe(page.current);
    return () => watch.disconnect();
  }, []);

  return (
    <aside aria-label="Preview" className="min-w-0 xl:sticky xl:top-6 xl:self-start">
      <p className="mb-2 text-sm font-medium text-gray-900">Preview <span className="font-normal text-gray-500">· {note}</span></p>
      <div ref={box} data-preview onClickCapture={(e) => { if (e.target.closest('a')) e.preventDefault(); }} className="overflow-hidden rounded-3xl border border-gray-200 bg-white" style={{ height: size.height }}>
        <div ref={page} className="flow-root" style={{ width: size.width, transform: `scale(${size.scale})`, transformOrigin: 'top left' }}>
          {children}
        </div>
      </div>
    </aside>
  );
};

export default PagePreview;
