import { useAuth } from '../../hooks/useAuth';
import { PortalLayout, type PortalNavItem } from '../../layouts/PortalLayout';

const RETAILER_NAV_ITEMS: PortalNavItem[] = [
  { to: '/retailer', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/retailer/inventory', label: 'Inventory', icon: 'inventory_2' },
  { to: '/retailer/sales', label: 'Sales', icon: 'point_of_sale' },
  {
    to: '/retailer/transactions',
    label: 'Transactions',
    icon: 'receipt_long',
  },
];

const RETAILER_PAGE_TITLES: Record<string, string> = {
  '/retailer': 'Business Dashboard',
  '/retailer/inventory': 'Available Inventory',
  '/retailer/sales': 'Register Sale',
  '/retailer/transactions': 'Transaction History',
  '/retailer/settings': 'Profile & Settings',
};

export function RetailerPortal() {
  const { organization } = useAuth();
  const businessName = organization?.name || 'Retailer Portal';

  return (
    <PortalLayout
      portalSubtitle={businessName}
      brandIcon="storefront"
      navItems={RETAILER_NAV_ITEMS}
      settingsPath="/retailer/settings"
      roleLabel={businessName}
      pageTitles={RETAILER_PAGE_TITLES}
      defaultTitle="Retailer Portal"
    />
  );
}
