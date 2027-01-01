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
}

function getInitials(name?: string | null): string {
  if (!name) return 'IN';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

const SIDEBAR_TRANSITION =
  'duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]';

export function PortalLayout({
  portalSubtitle,
  brandIcon,
  navItems,
  settingsPath,
  roleLabel,
  pageTitles,
  defaultTitle,
}: PortalLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [isSidebarHovered, setIsSidebarHovered] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isDesktopExpanded = desktopSidebarOpen || isSidebarHovered;
  const pageTitle = pageTitles[location.pathname] || defaultTitle;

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
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const handleNavSelect = () => {
    setDesktopSidebarOpen(false);
    setIsSidebarHovered(false);
    setMobileMenuOpen(false);
  };

  const handleToggleDesktopSidebar = () => {
    if (isDesktopExpanded) {
      setDesktopSidebarOpen(false);
      setIsSidebarHovered(false);
    } else {
      setDesktopSidebarOpen(true);
    }
  };

  const renderNavLinks = (collapsed = false, enableHoverExpand = false) => (
    <nav
      className="p-2 flex flex-col gap-1"
      aria-label="Portal Navigation"
      onMouseEnter={
        enableHoverExpand && !desktopSidebarOpen
          ? () => setIsSidebarHovered(true)
          : undefined
      }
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
            `relative flex items-center h-10 px-3 rounded-lg text-[14px] font-semibold transition-colors duration-150 ${
              isActive
                ? 'bg-light-surface-variant text-light-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`
          }
        >
          <span
            className="material-symbols-outlined text-[20px] shrink-0 w-6 text-center"
            aria-hidden="true"
          >
            {item.icon}
          </span>

          <span
            className={`truncate whitespace-nowrap overflow-hidden transition-all ${SIDEBAR_TRANSITION} ${
              collapsed
                ? 'max-w-0 opacity-0 ml-0'
                : 'max-w-[150px] opacity-100 ml-2.5'
            }`}
          >
            {item.label}
          </span>

          {item.badge !== undefined && (
            <>
              <span
                className={`ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-light-primary text-light-on-primary text-[12px] font-semibold tabular-nums shrink-0 transition-all ${SIDEBAR_TRANSITION} ${
                  collapsed
                    ? 'opacity-0 scale-75 pointer-events-none'
                    : 'opacity-100 scale-100'
                }`}
              >
                {item.badge}
              </span>
              <span
                className={`absolute top-2 right-2.5 w-2 h-2 rounded-full bg-light-primary transition-opacity ${SIDEBAR_TRANSITION} ${
                  collapsed ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              />
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="bg-light-surface text-light-on-surface font-body min-h-screen flex">
      {/* Desktop Collapsible Icon-Rail Sidebar (smooth glide + hover expand) */}
      <aside
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={`hidden lg:flex shrink-0 min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant flex-col justify-between overflow-hidden transition-[width] ${SIDEBAR_TRANSITION} ${
          isDesktopExpanded ? 'w-60' : 'w-16'
        }`}
      >
        <div>
          {/* Fixed-anchor Brand Header so icon never jumps */}
          <div className="h-16 px-4 border-b border-light-outline-variant flex items-center overflow-hidden">
            <NavLink
              to={navItems[0]?.to ?? '/'}
              title={`INVENTRO — ${portalSubtitle}`}
              aria-label={`INVENTRO — ${portalSubtitle}`}
              onClick={handleNavSelect}
              className="flex items-center min-w-0"
            >
              <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  {brandIcon}
                </span>
              </span>
              <span
                className={`flex flex-col min-w-0 whitespace-nowrap overflow-hidden transition-all ${SIDEBAR_TRANSITION} ${
                  isDesktopExpanded
                    ? 'max-w-[160px] opacity-100 ml-2.5'
                    : 'max-w-0 opacity-0 ml-0'
                }`}
              >
                <span className="font-headline font-bold text-[16px] leading-tight text-light-on-surface tracking-tight">
                  INVENTRO
                </span>
                <span className="font-body font-semibold text-[12px] leading-tight text-light-primary truncate">
                  {portalSubtitle}
                </span>
              </span>
            </NavLink>
          </div>

          {renderNavLinks(!isDesktopExpanded, true)}
        </div>

        {/* Bottom Sidebar Collapse / Expand Toggle */}
        <div className="p-2 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={handleToggleDesktopSidebar}
            title={isDesktopExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            aria-label={
              isDesktopExpanded ? 'Collapse sidebar' : 'Expand sidebar'
            }
            aria-expanded={isDesktopExpanded}
            className="w-full h-10 px-3 flex items-center rounded-lg text-[14px] font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-150 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[20px] shrink-0 w-6 text-center"
              aria-hidden="true"
            >
              {isDesktopExpanded ? 'left_panel_close' : 'left_panel_open'}
            </span>
            <span
              className={`truncate whitespace-nowrap overflow-hidden transition-all ${SIDEBAR_TRANSITION} ${
                isDesktopExpanded
                  ? 'max-w-[160px] opacity-100 ml-2.5'
                  : 'max-w-0 opacity-0 ml-0'
              }`}
            >
              Collapse Sidebar
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-40 lg:hidden flex transition-opacity ${SIDEBAR_TRANSITION} ${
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
          className={`relative z-50 w-64 max-w-[80vw] bg-light-surface-container-lowest border-r border-light-outline-variant flex flex-col justify-between transform transition-transform ${SIDEBAR_TRANSITION} ${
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
            {renderNavLinks(false, false)}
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
                    onClick={() => setProfileMenuOpen(false)}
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
          <Outlet />
        </main>
      </div>
    </div>
  );
}
