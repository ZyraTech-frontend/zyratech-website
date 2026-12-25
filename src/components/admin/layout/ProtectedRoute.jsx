/**
 * ProtectedRoute Component
 * Signed-in admins only. The permission key is taken from the page address (src/utils/adminAccess.js),
 * so a typed link to a section the admin has no key for shows "not allowed" (D-023). An explicit
 * requiredPermission / requiredRole still works. The server checks every request again.
 */

import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useAuth } from '../../../hooks/useAuth';
import { verifySession } from '../../../store/slices/authSlice';
import { requiredAccessFor, canUseKey, isSuperRole } from '../../../utils/adminAccess';
import { PERMISSION_TO_DEPARTMENT } from '../../../utils/permissionHelper';

const NotAllowed = ({ permissionKey }) => {
  const department = PERMISSION_TO_DEPARTMENT[permissionKey];
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100" data-testid="not-allowed">
      <div className="bg-white p-8 rounded-xl shadow text-center max-w-md">
        <h1 className="text-xl font-bold text-gray-900 mb-2">You don't have access to this section</h1>
        <p className="text-gray-600 mb-6">
          {permissionKey === 'super'
            ? 'Only a Super Admin can open this page.'
            : `This page needs the "${permissionKey || 'required'}" permission${department ? ` (${department} department)` : ''}. Ask a Super Admin if you need it.`}
        </p>
        <a href="/admin/dashboard" className="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
          Go to Dashboard
        </a>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ children, requiredPermission = null, requiredRole = null }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, isAuthenticated, userRole, userPermissions } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(verifySession());
    }
  }, [dispatch, isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  // C-101: signed in earlier but two-factor sign-in is off (or was reset). The sign-in page shows
  // the setup step; the API refuses everything else until it is done.
  if (user?.twoFactorEnabled === false) {
    return <Navigate to="/admin/login" replace />;
  }

  // Explicit role requirement (kept for existing routes)
  if (requiredRole && !(String(userRole || '').toLowerCase() === requiredRole.toLowerCase() || isSuperRole(userRole))) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // Key from the prop, else from the page address
  const needed = requiredPermission || requiredAccessFor(location.pathname);
  if (needed && !canUseKey(needed, { role: userRole, permissions: userPermissions })) {
    return <NotAllowed permissionKey={needed} />;
  }

  return children;
};

export default ProtectedRoute;
