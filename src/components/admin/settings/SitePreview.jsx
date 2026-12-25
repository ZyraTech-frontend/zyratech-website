/** The website's real footer and logo with the details as typed, shrunk to fit beside the form (C-111). */
import React, { useLayoutEffect, useRef, useState } from 'react';
import { FooterView } from '../../Footer';
import { BUILT_IN_LOGO } from '../../../utils/siteDetails';

const DESKTOP = 1040; // the footer's desktop layout, before shrinking

const SitePreview = ({ site }) => {
  const box = useRef(null);
  const page = useRef(null);
  const [size, setSize] = useState({ scale: 1, height: undefined, width: undefined });

  useLayoutEffect(() => {
    const fit = () => {
      if (!box.current || !page.current) return;
      const room = box.current.clientWidth;
      // The footer switches layout by screen width, so on a phone show the phone version at full size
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
      <p className="mb-2 text-sm font-medium text-gray-900">Preview <span className="font-normal text-gray-500">· visitors see this after you save</span></p>
      <div ref={box} inert className="overflow-hidden rounded-3xl border border-gray-200 bg-white" style={{ height: size.height }}>
        <div ref={page} style={{ width: size.width, transform: `scale(${size.scale})`, transformOrigin: 'top left' }}>
          <div className="flex items-center px-8 py-2">
            <img src={site.logoUrl || BUILT_IN_LOGO} alt="" className="h-24 w-auto max-w-full object-contain" />
          </div>
          <FooterView site={site} />
        </div>
      </div>
    </aside>
  );
};

export default SitePreview;
