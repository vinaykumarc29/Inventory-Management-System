import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useAuth } from '../../hooks/useAuth';
import type { OrganizationStatus } from '../../types/auth.types';

const STATUS_META: Record<
  OrganizationStatus,
  {
    badge: string;
    title: string;
    description: string;
    icon: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  PENDING: {
    badge: 'Pending Approval',
    title: 'Your registration is under review',
    description:
      'A Super Admin is reviewing your business details. Once approved, you will get full access to your Retailer Portal.',
    icon: 'hourglass_top',
    badgeClass: 'bg-warning-container text-on-warning-container',
    dotClass: 'bg-warning',
  },
  APPROVED: {
    badge: 'Approved',
    title: 'Your business account is active',
    description: 'You can now enter your Retailer Portal.',
    icon: 'verified',
    badgeClass: 'bg-success-container text-on-success-container',
    dotClass: 'bg-success',
  },
  REJECTED: {
    badge: 'Rejected',
    title: 'Your registration was not approved',
    description:
      'Please review the feedback from the platform administrator below or contact support for assistance.',
    icon: 'cancel',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
    dotClass: 'bg-light-error',
  },
  SUSPENDED: {
    badge: 'Suspended',
    title: 'Your retailer account is currently suspended',
    description:
      'Access to business operations has been paused by a platform administrator. Contact support to resolve this.',
    icon: 'block',
    badgeClass: 'bg-light-error-container text-light-on-error-container',
    dotClass: 'bg-light-error',
  },
};

export function RegistrationStatusPage() {
  const { user, organization, logout, refreshSession } = useAuth();
  const navigate = useNavigate();

  const status: OrganizationStatus = organization?.status ?? 'PENDING';
  const meta = STATUS_META[status];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="bg-light-surface text-light-on-surface font-body min-h-screen flex flex-col">
      <header className="h-16 px-gutter-lg flex items-center justify-between max-w-[1200px] w-full mx-auto">
        <BrandLogo to="/" />
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            logout
          </span>
          <span>Sign Out</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-gutter-lg py-gutter-xl">
        <div className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-xl flex flex-col items-center text-center gap-5">
          <div className="w-14 h-14 rounded-xl bg-light-surface-variant text-light-primary flex items-center justify-center">
            <span
              className="material-symbols-outlined text-[30px]"
              aria-hidden="true"
            >
              {meta.icon}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold ${meta.badgeClass}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
              aria-hidden="true"
            />
            {meta.badge}
          </span>

          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline font-bold text-[24px] leading-8 text-light-on-surface">
              {meta.title}
            </h1>
            <p className="text-[14px] leading-5 text-light-on-surface-variant">
              {meta.description}
            </p>
          </div>

          {organization && (
            <div className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low p-4 text-left flex flex-col gap-2 text-[13px]">
              <div className="flex justify-between gap-4">
                <span className="text-light-on-surface-variant">Business</span>
                <span className="font-semibold text-light-on-surface">
                  {organization.name}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-light-on-surface-variant">Applicant</span>
                <span className="font-semibold text-light-on-surface">
                  {user?.fullName} ({user?.email})
                </span>
              </div>
              {organization.rejectionReason && (
                <div className="pt-2 mt-1 border-t border-light-outline-variant">
                  <p className="text-[12px] font-semibold text-light-error">
                    Rejection Reason
                  </p>
                  <p className="text-[13px] text-light-on-surface mt-0.5">
                    {organization.rejectionReason}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void refreshSession()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                refresh
              </span>
              <span>Check Status Again</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
