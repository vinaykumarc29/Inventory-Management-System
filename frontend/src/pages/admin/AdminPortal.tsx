import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi } from '../../api/admin.api';
import { PortalLayout, type PortalNavItem } from '../../layouts/PortalLayout';

export interface AdminOutletContext {
  refreshPendingCount: () => Promise<void>;
}

const ADMIN_PAGE_TITLES: Record<string, string> = {
  '/admin': 'Admin Dashboard',
  '/admin/retailers': 'All Retailers',
  '/admin/approvals': 'Pending Approvals',
  '/admin/settings': 'Profile & Settings',
};

export function AdminPortal() {
  const [pendingCount, setPendingCount] = useState<number>(0);

  const refreshPendingCount = useCallback(async () => {
    try {
      const data = await adminApi.getDashboard();
      setPendingCount(data.stats.pending);
    } catch {
      // Keep previous badge count on transient errors
    }
  }, []);

  useEffect(() => {
    void refreshPendingCount();
  }, [refreshPendingCount]);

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

  const outletContext = useMemo<AdminOutletContext>(
    () => ({ refreshPendingCount }),
    [refreshPendingCount]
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
      outletContext={outletContext}
    />
  );
}
