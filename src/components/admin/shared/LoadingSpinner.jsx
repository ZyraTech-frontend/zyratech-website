/**
 * LoadingSpinner (kept for existing imports)
 * Five states — Loading: shows a grey skeleton shaped like a page instead of a full-page spinner,
 * after a short delay so fast loads never flash. See docs/platform/guides/five-states.md.
 */

import React from 'react';
import { SkeletonDetail } from '../../states/Skeleton';
import useDelayedLoading from '../../states/useDelayedLoading';

const LoadingSpinner = ({ text = 'Loading' }) => {
  const show = useDelayedLoading(true);
  return (
    <div className="p-4 md:p-6" aria-label={text}>
      {show ? <SkeletonDetail /> : <div aria-busy="true" className="min-h-[50vh]" />}
    </div>
  );
};

export default LoadingSpinner;
