import useDelayedLoading from './useDelayedLoading';

/**
 * Five states — Loading, for pages that return early while loading (`if (loading) return ...`).
 * Draws nothing for the first moment, then the skeleton, so quick loads never flash.
 *   if (loading) return <AdminLayout><DelayedSkeleton><SkeletonDetail /></DelayedSkeleton></AdminLayout>;
 */
const DelayedSkeleton = ({ children, minHeight = 'min-h-[50vh]' }) => {
  const show = useDelayedLoading(true);
  return show ? children : <div aria-busy="true" className={minHeight} />;
};

export default DelayedSkeleton;
