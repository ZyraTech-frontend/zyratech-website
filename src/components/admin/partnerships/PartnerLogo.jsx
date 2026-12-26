/** The organisation's logo, or its initials when there is none (C-073). */
import React, { useState } from 'react';
import { Avatar } from '../ui/AdminKit';

// eslint-disable-next-line react-refresh/only-export-components
export const nameOf = (p) => p.organizationName || p.name || 'Unnamed organisation';

const PartnerLogo = ({ p, size = 'md' }) => {
  const [broken, setBroken] = useState(false);
  const s = size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';
  if (p.logo && !broken) {
    return (
      <span className={`${s} shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200`}>
        <img src={p.logo} alt="" className="h-full w-full object-cover" onError={() => setBroken(true)} />
      </span>
    );
  }
  return <span className={`${s} shrink-0 rounded-2xl`}><Avatar name={nameOf(p)} size={size === 'lg' ? 'lg' : 'md'} /></span>;
};

export default PartnerLogo;
