import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useAdminAccess } from '../../../hooks/useAdminAccess';
import { activeItem, visibleNav } from './adminNav';

/** Sections/pages this admin may open and the one that matches the address. */
const useAdminNav = () => {
  const { canPath } = useAdminAccess();
  const { pathname } = useLocation();
  const nav = useMemo(() => visibleNav(canPath), [canPath]);
  return { nav, active: activeItem(nav, pathname), pathname };
};

export default useAdminNav;
