import React from 'react';

/** Roughly how a page looks in Google's results. */
const SearchPreview = ({ preview, path }) => (
  <aside aria-label="Preview" className="min-w-0">
    <p className="mb-2 text-sm font-medium text-gray-900">Preview <span className="font-normal text-gray-500">· Google decides when to show a change</span></p>
    <div className="rounded-3xl border border-gray-200 bg-white p-5 sm:p-7">
      <p className="truncate text-sm text-gray-600">zyratechhub.com{path === '/' ? '' : path}</p>
      <p className="mt-1 break-words text-xl text-[#1a0dab]">{preview.title} | Zyra Tech Hub</p>
      <p className="mt-1 line-clamp-2 break-words text-sm text-gray-600">{preview.description}</p>
    </div>
  </aside>
);

export default SearchPreview;
