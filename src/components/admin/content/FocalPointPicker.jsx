/**
 * Pick the part of a hero photo that must stay in view (C-084). Click the photo (or use the arrow keys)
 * to move the point; the two previews show how a wide screen and a phone will crop it.
 */
import React from 'react';
import { Crosshair, Monitor, Smartphone } from 'lucide-react';
import { objectPosition } from '../../../utils/heroFocus';

const STEP = 5;

const FocalPointPicker = ({ src, value, onChange }) => {
  const set = (x, y) => onChange({ x: Math.min(100, Math.max(0, Math.round(x))), y: Math.min(100, Math.max(0, Math.round(y))) });
  const pick = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };
  const key = (e) => {
    const moves = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };
    if (!moves[e.key]) return;
    e.preventDefault();
    set(value.x + moves[e.key][0], value.y + moves[e.key][1]);
  };
  const pos = objectPosition(value);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-sm font-medium text-gray-700"><Crosshair size={15} aria-hidden="true" />Keep in view</p>
        <div className="flex gap-1.5 text-xs">
          {[['Top', 50, 0], ['Centre', 50, 50], ['Bottom', 50, 100]].map(([label, x, y]) => (
            <button key={label} type="button" onClick={() => set(x, y)} className={`rounded-full px-2.5 py-1 ring-1 outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/40 ${value.x === x && value.y === y ? 'bg-[#004fa2] text-white ring-[#004fa2]' : 'bg-white text-gray-600 ring-gray-200 hover:text-gray-900'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-gray-500">Click the part of the photo that must always show, such as a face. Arrow keys move it too.</p>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <div className="flex items-center justify-center overflow-hidden rounded-xl bg-gray-100 p-2 ring-1 ring-gray-200">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Point to keep in view"
            aria-valuetext={`${value.x}% from the left, ${value.y}% from the top`}
            aria-valuenow={value.y}
            aria-valuemin={0}
            aria-valuemax={100}
            onClick={pick}
            onKeyDown={key}
            className="relative inline-block cursor-crosshair rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#004fa2]/50"
          >
            <img src={src} alt="" className="block max-h-72 w-auto max-w-full rounded-lg" draggable={false} />
            <span
              className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#004fa2]/70 shadow-[0_0_0_2px_rgba(0,79,162,0.6)]"
              style={{ left: `${value.x}%`, top: `${value.y}%` }}
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex gap-3 sm:flex-col">
          <figure>
            <figcaption className="mb-1 flex items-center gap-1 text-xs text-gray-500"><Monitor size={12} aria-hidden="true" />Wide screen</figcaption>
            <img src={src} alt="" className="h-20 w-40 rounded-lg object-cover ring-1 ring-gray-200" style={{ objectPosition: pos }} />
          </figure>
          <figure>
            <figcaption className="mb-1 flex items-center gap-1 text-xs text-gray-500"><Smartphone size={12} aria-hidden="true" />Phone</figcaption>
            <img src={src} alt="" className="h-28 w-16 rounded-lg object-cover ring-1 ring-gray-200" style={{ objectPosition: pos }} />
          </figure>
        </div>
      </div>
    </div>
  );
};

export default FocalPointPicker;
