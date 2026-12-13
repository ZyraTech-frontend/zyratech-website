/**
 * useAdminAccess - what the signed-in admin may see (D-023). Server checks are the real security.
 *   const { can, canPath, isSuper } = useAdminAccess();
 *   can('transactions')  canPath('/admin/payments')
 */
import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { canUseKey, canOpenPath, isSuperRole } from '../utils/adminAccess';

export const useAdminAccess = () => {
  const { userRole, userPermissions } = useAuth();
  return useMemo(() => {
    const access = { role: userRole, permissions: userPermissions };
    return {
      isSuper: isSuperRole(userRole),
      permissions: userPermissions,
      can: (key) => canUseKey(key, access),
      canPath: (path) => canOpenPath(path, access),
    };
  }, [userRole, userPermissions]);
};

export default useAdminAccess;
