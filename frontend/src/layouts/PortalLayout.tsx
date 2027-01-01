import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { useAuth } from '../hooks/useAuth';

export interface PortalNavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
  badge?: string | number;
}

interface PortalLayoutProps {
  portalSubtitle: string;
  brandIcon: string;
  navItems: PortalNavItem[];
  settingsPath: string;
  roleLabel: string;
  pageTitles: Record<string, string>;
  defaultTitle: string;
  outletContext?: unknown;
}

function getInitials(name?: string | null): string {
  if (!name) return 'IN';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function PortalLayout({
  portalSubtitle,
  brandIcon,
  navItems,
  settingsPath,
  roleLabel,
  pageTitles,
  defaultTitle,
  outletContext,
}: PortalLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const pageTitle = pageTitles[location.pathname] || defaultTitle;

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleNavSelect = () => {
    setDesktopSidebarOpen(false);
    setMobileMenuOpen(false);
  };

  const renderNavLinks = (collapsed = false) => (
    <nav
      className="p-gutter-sm flex flex-col gap-1"
      aria-label="Portal Navigation"
    >
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          title={collapsed ? item.label : undefined}
          aria-label={collapsed ? item.label : undefined}
          onClick={handleNavSelect}
          className={({ isActive }) =>
            `relative flex items-center rounded-lg text-[14px] font-semibold transition-all duration-200 ease-out ${
              collapsed
                ? 'justify-center px-0 py-2.5'
                : 'justify-between gap-gutter-sm px-3 py-2'
            } ${
              isActive
                ? 'bg-light-surface-variant text-light-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`
          }
        >
          <span
            className={`flex items-center min-w-0 ${
              collapsed ? 'justify-center' : 'gap-gutter-sm'
            }`}
          >
            <span
              className="material-symbols-outlined text-[20px] shrink-0"
              aria-hidden="true"
            >
              {item.icon}
            </span>
            {!collapsed && <span className="truncate">{item.label}</span>}
          </span>

          {item.badge !== undefined &&
            (collapsed ? (
              <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-light-primary" />
            ) : (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary text-[12px] font-semibold tabular-nums shrink-0">
                {item.badge}
              </span>
            ))}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="bg-light-surface text-light-on-surface font-body min-h-screen flex">
      {/* Desktop Collapsible Icon-Rail Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant flex-col justify-between overflow-hidden transition-[width] duration-200 ease-out ${
          desktopSidebarOpen ? 'w-60' : 'w-16'
        }`}
      >
        <div>
          <div
            className={`h-16 border-b border-light-outline-variant flex items-center transition-all duration-200 ${
              desktopSidebarOpen
                ? 'px-gutter-md justify-start'
                : 'px-0 justify-center'
            }`}
          >
            {desktopSidebarOpen ? (
              <BrandLogo
                to={navItems[0]?.to ?? '/'}
                subtitle={portalSubtitle}
                icon={brandIcon}
              />
            ) : (
              <NavLink
                to={navItems[0]?.to ?? '/'}
                title={`INVENTRO — ${portalSubtitle}`}
                aria-label={`INVENTRO — ${portalSubtitle}`}
                onClick={handleNavSelect}
                className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  {brandIcon}
                </span>
              </NavLink>
            )}
          </div>

          {renderNavLinks(!desktopSidebarOpen)}
        </div>

        {/* Bottom Sidebar Collapse / Expand Toggle */}
        <div className="p-gutter-sm border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => setDesktopSidebarOpen((prev) => !prev)}
            title={desktopSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-label={
              desktopSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'
            }
            aria-expanded={desktopSidebarOpen}
            className={`w-full flex items-center rounded-lg text-[14px] font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change cursor-pointer ${
              desktopSidebarOpen
                ? 'gap-gutter-sm px-3 py-2 justify-start'
                : 'py-2.5 justify-center'
            }`}
          >
            <span
              className="material-symbols-outlined text-[20px] shrink-0"
              aria-hidden="true"
            >
              {desktopSidebarOpen ? 'left_panel_close' : 'left_panel_open'}
            </span>
            {desktopSidebarOpen && (
              <span className="truncate">Collapse Sidebar</span>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-40 lg:hidden flex transition-opacity duration-200 ease-out ${
          mobileMenuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="fixed inset-0 bg-black/35"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
        <aside
          className={`relative z-50 w-64 max-w-[80vw] bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transform transition-transform duration-200 ease-out ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="h-16 px-gutter-md border-b border-light-outline-variant flex items-center justify-between">
              <BrandLogo
                to={navItems[0]?.to ?? '/'}
                subtitle={portalSubtitle}
                icon={brandIcon}
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>
            {renderNavLinks(false)}
          </div>

          <div className="p-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-gutter-sm px-3 py-2 rounded-lg text-[14px] font-semibold text-light-error hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                logout
              </span>
              <span>Logout</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-md lg:px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                menu
              </span>
            </button>
            <h1 className="font-headline font-bold text-[20px] leading-7 text-light-on-surface truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                notifications
              </span>
            </button>

            <div
              ref={menuRef}
              className="relative pl-gutter-sm border-l border-light-outline-variant"
            >
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-gutter-sm px-2 py-1 rounded-lg hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center text-[12px] font-semibold">
                  {getInitials(user?.fullName)}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-[14px] font-semibold text-light-on-surface leading-tight">
                    {user?.fullName ?? 'User'}
                  </span>
                  <span className="text-[12px] text-light-on-surface-variant leading-tight">
                    {roleLabel}
                  </span>
                </div>
                <span
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-52 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-lg py-1 z-30"
                >
                  <NavLink
                    to={settingsPath}
                    role="menuitem"
                    className="flex items-center gap-gutter-sm px-3 py-2 text-[14px] text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <span
                      className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                      aria-hidden="true"
                    >
                      settings
                    </span>
                    <span>Profile & Settings</span>
                  </NavLink>
                  <div className="my-1 border-t border-light-outline-variant" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-gutter-sm px-3 py-2 text-[14px] text-light-error hover:bg-light-error-container hover:text-light-on-error-container transition-colors duration-state-change cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-[18px]"
                      aria-hidden="true"
                    >
                      logout
                    </span>
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-gutter-md lg:p-gutter-lg flex-1 max-w-[1400px] w-full">
          <Outlet context={outletContext} />
        </main>
      </div>
    </div>
  );
}
