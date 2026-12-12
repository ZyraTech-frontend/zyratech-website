import React from 'react';

/**
 * Five states — Loading. Grey placeholders shaped like the real layout (never a full-page spinner).
 * Pick the shape that matches the page: SkeletonCards (grids), SkeletonTable (tables), SkeletonList (rows),
 * SkeletonDetail (detail pages), SkeletonForm (edit pages), SkeletonStats (dashboard figures).
 */
export const SkeletonBox = ({ className = '' }) => (
  <div className={`bg-gray-200/80 rounded-md animate-pulse ${className}`} aria-hidden="true" />
);

const Wrap = ({ children, label = 'Loading' }) => (
  <div role="status" aria-busy="true" aria-live="polite">
    <span className="sr-only">{label}…</span>
    {children}
  </div>
);

export const SkeletonCards = ({ count = 6, columns = 'md:grid-cols-2 lg:grid-cols-3', withImage = false }) => (
  <Wrap>
    <div className={`grid grid-cols-1 ${columns} gap-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
          {withImage && <SkeletonBox className="h-36 w-full rounded-lg" />}
          <SkeletonBox className="h-5 w-2/3" />
          <SkeletonBox className="h-3 w-full" />
          <SkeletonBox className="h-3 w-5/6" />
          <div className="flex justify-end gap-2 pt-3">
            <SkeletonBox className="h-8 w-8" />
            <SkeletonBox className="h-8 w-8" />
          </div>
        </div>
      ))}
    </div>
  </Wrap>
);

export const SkeletonTable = ({ rows = 8, columns = 5 }) => (
  <Wrap>
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="flex gap-4 px-4 py-3 border-b border-gray-100 bg-gray-50">
        {Array.from({ length: columns }).map((_, i) => (
          <SkeletonBox key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4 px-4 py-4 border-b border-gray-50 last:border-0">
          {Array.from({ length: columns }).map((_, c) => (
            <SkeletonBox key={c} className={`h-4 flex-1 ${c === 0 ? 'max-w-[30%]' : ''}`} />
          ))}
        </div>
      ))}
    </div>
  </Wrap>
);

export const SkeletonList = ({ rows = 6 }) => (
  <Wrap>
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
          <SkeletonBox className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <SkeletonBox className="h-4 w-1/3" />
            <SkeletonBox className="h-3 w-2/3" />
          </div>
          <SkeletonBox className="h-8 w-20" />
        </div>
      ))}
    </div>
  </Wrap>
);

export const SkeletonDetail = () => (
  <Wrap>
    <div className="space-y-6">
      <div className="space-y-3">
        <SkeletonBox className="h-7 w-1/2" />
        <SkeletonBox className="h-4 w-1/3" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-6 space-y-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <SkeletonBox key={i} className={`h-4 ${i % 3 === 2 ? 'w-2/3' : 'w-full'}`} />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <SkeletonBox className="h-3 w-1/3" />
              <SkeletonBox className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </Wrap>
);

export const SkeletonForm = ({ fields = 6 }) => (
  <Wrap>
    <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-5">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <SkeletonBox className="h-3 w-32" />
          <SkeletonBox className={`w-full ${i === fields - 1 ? 'h-28' : 'h-10'}`} />
        </div>
      ))}
      <div className="flex justify-end gap-3 pt-2">
        <SkeletonBox className="h-10 w-24" />
        <SkeletonBox className="h-10 w-32" />
      </div>
    </div>
  </Wrap>
);

export const SkeletonStats = ({ count = 4 }) => (
  <Wrap>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 space-y-3">
          <SkeletonBox className="h-3 w-1/2" />
          <SkeletonBox className="h-7 w-1/3" />
        </div>
      ))}
    </div>
  </Wrap>
);
