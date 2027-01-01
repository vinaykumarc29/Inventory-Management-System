import { useMemo } from 'react';
import { useAdminDashboard } from '../../hooks/useAdmin';
import { PortalLayout, type PortalNavItem } from '../../layouts/PortalLayout';

const ADMIN_PAGE_TITLES: Record<string, string> = {
  '/admin': 'Admin Dashboard',
  '/admin/retailers': 'All Retailers',
  '/admin/approvals': 'Pending Approvals',
  '/admin/settings': 'Profile & Settings',
};

export function AdminPortal() {
  const { data } = useAdminDashboard();
  const pendingCount = data?.stats.pending ?? 0;

  const navItems = useMemo<PortalNavItem[]>(
    () => [
      { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
      { to: '/admin/retailers', label: 'All Retailers', icon: 'store' },
      {
        to: '/admin/approvals',
        label: 'Pending Approvals',
        icon: 'pending_actions',
        badge: pendingCount > 0 ? pendingCount : undefined,
      },
    ],
    [pendingCount]
  );

  return (
    <PortalLayout
      portalSubtitle="Admin Portal"
      brandIcon="admin_panel_settings"
      navItems={navItems}
      settingsPath="/admin/settings"
      roleLabel="Super Admin"
      pageTitles={ADMIN_PAGE_TITLES}
      defaultTitle="Admin Portal"
    />
  );
}
