import { Link } from 'react-router-dom';
import { BrandLogo } from '../../components/common/BrandLogo';
import { getDefaultRouteForUser } from '../../context/auth.context';
import { useAuth } from '../../hooks/useAuth';

const FEATURES = [
  {
    icon: 'inventory',
    title: 'Inventory Management',
    description:
      'Register products with unique SKUs, units of measurement, purchase/selling prices, restock logs, and manual stock adjustments.',
    tone: 'primary' as const,
  },
  {
    icon: 'upload_file',
    title: 'Bulk CSV & Excel Import',
    description:
      'Upload hundreds of products or historical sales in one batch with pre-import validation previews and duplicate SKU protection.',
    tone: 'primary' as const,
  },
  {
    icon: 'shopping_cart_checkout',
    title: 'Sales Management',
    description:
      'Bill single or multiple products in one transaction with optional walk-in customer info, discounts, and atomic stock deduction.',
    tone: 'primary' as const,
  },
  {
    icon: 'receipt_long',
    title: 'Automatic Invoice Generation',
    description:
      'Every confirmed sale generates a uniquely numbered invoice ready for instant preview, printing, or PDF download.',
    tone: 'primary' as const,
  },
  {
    icon: 'notifications_active',
    title: 'Stock Monitoring & Alerts',
    description:
      'Configure per-product low-stock thresholds, spot out-of-stock SKUs immediately, and prevent overselling at checkout.',
    tone: 'warning' as const,
  },
  {
    icon: 'monitoring',
    title: 'Business & Profit Analytics',
    description:
      'Track daily, weekly, and monthly revenue, cost of goods sold, gross profit margin, and best- or slow-moving products.',
    tone: 'primary' as const,
  },
];

const STEPS = [
  {
    step: 'Step 1',
    title: 'Register Business',
    description:
      'Submit personal and store details to create a pending retailer account.',
  },
  {
    step: 'Step 2',
    title: 'Admin Approval',
    description:
      'Super Admin reviews and activates your isolated business portal.',
  },
  {
    step: 'Step 3',
    title: 'Add Inventory',
    description:
      'Add SKUs individually or bulk import your catalog via CSV/Excel.',
  },
  {
    step: 'Step 4',
    title: 'Register Sales',
    description:
      'Create multi-product bills, deduct stock, and download PDF invoices.',
  },
  {
    step: 'Step 5',
    title: 'Monitor Profit',
    description:
      'Review gross profit margins, stock alerts, and sales trends.',
  },
];

export function LandingPage() {
  const { user, organization } = useAuth();
  const portalRoute = user ? getDefaultRouteForUser(user, organization) : null;

  return (
    <div className="bg-light-surface text-light-on-surface font-body min-h-screen flex flex-col">
      {/* Public Navigation Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <BrandLogo to="/" />

          <nav
            className="hidden md:flex items-center gap-gutter-lg"
            aria-label="Primary Navigation"
          >
            <a
              href="#home"
              className="text-[14px] font-semibold text-light-on-surface hover:text-light-primary transition-colors duration-state-change"
            >
              Home
            </a>
            <a
              href="#features"
              className="text-[14px] font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-[14px] font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-gutter-sm">
            {portalRoute ? (
              <Link
                to={portalRoute}
                className="inline-flex items-center justify-center gap-2 px-gutter-md py-gutter-sm rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-state-change"
              >
                <span>Open Portal</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-lg bg-transparent text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  Register Business
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="home" className="flex-1">
        {/* Centered Hero Section */}
        <section className="max-w-[1200px] mx-auto px-gutter-lg pt-16 pb-12 text-center">
          <div className="max-w-3xl mx-auto flex flex-col items-center gap-gutter-md">
            <h1 className="font-headline font-extrabold text-[32px] md:text-[48px] leading-[1.15] tracking-tight text-light-on-surface text-balance">
              Structured inventory, billing, and profit clarity for independent
              retailers
            </h1>
            <p className="text-[16px] leading-6 text-light-on-surface-variant max-w-2xl text-pretty">
              Manage your product catalog, bulk-import stock via CSV, register
              multi-item sales with automatic stock deduction, and generate PDF
              invoices from one isolated business portal.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-sm">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-state-change"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  storefront
                </span>
                <span>Register Your Business</span>
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-lg bg-light-surface-container-lowest text-light-on-surface text-[14px] font-semibold border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <span>Explore Features</span>
              </a>
            </div>
          </div>

          {/* Product Ledger Preview Frame */}
          <div className="mt-12 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-lg text-left">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-[20px] text-light-primary"
                  aria-hidden="true"
                >
                  point_of_sale
                </span>
                <span className="text-[16px] font-semibold text-light-on-surface">
                  Live Portal Snapshot — GreenLeaf Organic Mart
                </span>
              </div>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-[12px] font-semibold"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full bg-success"
                  aria-hidden="true"
                />
                <span>Multi-Tenant Isolated</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-lg">
              <div className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant">
                <p className="text-[12px] font-semibold text-light-on-surface-variant">
                  Total Revenue (30d)
                </p>
                <p className="font-headline font-bold text-[24px] leading-8 text-light-on-surface tabular-nums mt-1">
                  ₹2,84,500.00
                </p>
              </div>
              <div className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant">
                <p className="text-[12px] font-semibold text-light-on-surface-variant">
                  Gross Profit
                </p>
                <p className="font-headline font-bold text-[24px] leading-8 text-light-primary tabular-nums mt-1">
                  ₹98,204.00
                </p>
              </div>
              <div className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant">
                <p className="text-[12px] font-semibold text-light-on-surface-variant">
                  Inventory Value
                </p>
                <p className="font-headline font-bold text-[24px] leading-8 text-light-on-surface tabular-nums mt-1">
                  ₹4,89,200.00
                </p>
              </div>
              <div className="bg-light-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant">
                <p className="text-[12px] font-semibold text-light-on-surface-variant">
                  Low-Stock Alerts
                </p>
                <p className="font-headline font-bold text-[24px] leading-8 text-accent tabular-nums mt-1">
                  12 SKUs
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="bg-light-surface-container-low border-y border-light-outline-variant py-16"
        >
          <div className="max-w-[1200px] mx-auto px-gutter-lg">
            <div className="max-w-2xl mb-gutter-xl">
              <h2 className="font-headline font-bold text-[32px] leading-10 tracking-tight text-light-on-surface">
                Everything required for Phase 1 retail operations
              </h2>
              <p className="text-[14px] leading-5 text-light-on-surface-variant mt-gutter-sm">
                Built with transactional stock integrity so every sale, restock,
                and cancellation stays audited.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {FEATURES.map((feature) => (
                <article
                  key={feature.title}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-sm h-full"
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      feature.tone === 'warning'
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-light-surface-variant text-light-primary'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[22px]"
                      aria-hidden="true"
                    >
                      {feature.icon}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-light-on-surface">
                    {feature.title}
                  </h3>
                  <p className="text-[14px] leading-5 text-light-on-surface-variant">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          className="max-w-[1200px] mx-auto px-gutter-lg py-16"
        >
          <div className="max-w-2xl mb-gutter-xl">
            <h2 className="font-headline font-bold text-[32px] leading-10 tracking-tight text-light-on-surface">
              How INVENTRO works
            </h2>
            <p className="text-[14px] leading-5 text-light-on-surface-variant mt-gutter-sm">
              From retailer onboarding and super-admin verification to daily
              billing in five clear steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-gutter-md items-stretch">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex flex-col gap-gutter-sm"
              >
                <span className="font-mono text-[12px] font-medium text-light-primary">
                  {item.step}
                </span>
                <h3 className="text-[16px] font-semibold text-light-on-surface">
                  {item.title}
                </h3>
                <p className="text-[13px] leading-[18px] text-light-on-surface-variant">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface-container-lowest border-t border-light-outline-variant">
        <div className="max-w-[1200px] mx-auto px-gutter-lg py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-[20px] text-light-primary"
                aria-hidden="true"
              >
                inventory_2
              </span>
              <span className="font-headline font-bold text-[16px] text-light-on-surface">
                INVENTRO
              </span>
            </div>
            <p className="text-[13px] text-light-on-surface-variant">
              Multi-tenant Inventory & Business Management System 
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-lg text-[13px] text-light-on-surface-variant">
            <a
              href="mailto:chippevinaykumar@gmail.com"
              className="hover:text-light-primary"
            >
              chippevinaykumar@gmail.com
            </a>
            <a href="#home" className="hover:text-light-primary">
              Privacy Policy
            </a>
            <a href="#home" className="hover:text-light-primary">
              Terms & Conditions
            </a>
            <span>© 2026 INVENTRO</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
