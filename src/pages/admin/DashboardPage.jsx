/**
 * Admin dashboard page - one clean overview for every admin (sections follow permissions, D-023).
 */
import React from 'react';
import AdminLayout from '../../components/admin/layout/AdminLayout';
import { useAuth } from '../../hooks/useAuth';
import AdminOverview from './dashboards/AdminOverview';

const DashboardPage = () => {
  const { user } = useAuth();
  return (
    <AdminLayout>
      <AdminOverview user={user} />
    </AdminLayout>
  );
};

export default DashboardPage;
