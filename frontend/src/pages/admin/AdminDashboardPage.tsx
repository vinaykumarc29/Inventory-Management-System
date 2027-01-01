import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiClientError } from '../../api/client';
import { RejectModal } from '../../components/admin/RejectModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { formatShortDate, formatShortId } from '../../utils/formatters';
import {
  useAdminDashboard,
  useAdminOrganizations,
  useApproveRetailer,
  useRejectRetailer,
} from '../../hooks/useAdmin';
import type { RetailerListItem } from '../../types/admin.types';

export function AdminDashboardPage() {
  const dashboardQuery = useAdminDashboard();
  const pendingQuery = useAdminOrganizations({
    status: 'PENDING',
    page: 1,
    limit: 3,
  });

  const approveMutation = useApproveRetailer();
  const rejectMutation = useRejectRetailer();

  const [rejectTarget, setRejectTarget] = useState<RetailerListItem | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);

  const handleApprove = async (item: RetailerListItem) => {
    setActionError(null);
    try {
      await approveMutation.mutateAsync(item.id);
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to approve retailer.'
      );
    }
  };

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return;
    setActionError(null);
    try {
      await rejectMutation.mutateAsync({ id: rejectTarget.id, reason });
      setRejectTarget(null);
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to reject retailer.'
      );
    }
  };

  if (dashboardQuery.isLoading || pendingQuery.isLoading) {
    return (
      <div className="py-12 text-center text-[14px] text-light-on-surface-variant">
        Loading admin dashboard...
      </div>
    );
  }

  const queryError = dashboardQuery.error || pendingQuery.error;
  const errorMessage =
    actionError ||
    (queryError instanceof ApiClientError
      ? queryError.message
      : queryError
        ? 'Failed to load admin dashboard.'
        : null);

  const stats = dashboardQuery.data?.stats ?? {
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    suspended: 0,
  };
  const pendingItems = pendingQuery.data?.items ?? [];
  const recentRegistrations = dashboardQuery.data?.recentRegistrations ?? [];

  const kpiCards = [
    {
      label: 'Total Retailers',
      value: stats.total,
      icon: 'groups',
      iconClass: 'text-light-primary',
      valueClass: 'text-light-on-surface',
    },
    {
      label: 'Approved',
      value: stats.approved,
      icon: 'verified',
      iconClass: 'text-success',
      valueClass: 'text-light-on-surface',
    },
    {
      label: 'Pending Approval',
      value: stats.pending,
      icon: 'hourglass_top',
      iconClass: 'text-warning',
      valueClass: 'text-warning',
    },
    {
      label: 'Rejected',
      value: stats.rejected,
      icon: 'cancel',
      iconClass: 'text-light-error',
      valueClass: 'text-light-on-surface',
    },
    {
      label: 'Suspended',
      value: stats.suspended,
      icon: 'block',
      iconClass: 'text-light-error',
      valueClass: 'text-light-on-surface',
    },
  ];

  const activeBusyId =
    (approveMutation.isPending ? approveMutation.variables : null) ||
    (rejectMutation.isPending ? rejectMutation.variables?.id : null);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-light-error/30 bg-light-error-container px-4 py-3 text-[13px] text-light-on-error-container flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => {
              void dashboardQuery.refetch();
              void pendingQuery.refetch();
            }}
            className="font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 5 Platform KPI Cards */}
      <section
        aria-label="Platform Statistics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-stretch"
      >
        {kpiCards.map((card) => (
          <article
            key={card.label}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm h-full"
          >
            <header className="flex items-center justify-between gap-gutter-xs">
              <h2 className="text-[12px] font-semibold text-light-on-surface-variant">
                {card.label}
              </h2>
              <span
                className={`material-symbols-outlined text-[18px] ${card.iconClass}`}
                aria-hidden="true"
              >
                {card.icon}
              </span>
            </header>
            <p
              className={`font-headline font-bold text-[24px] leading-8 tabular-nums ${card.valueClass}`}
            >
              {card.value}
            </p>
          </article>
        ))}
      </section>

      {/* Pending Retailer Approvals Queue */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline font-bold text-[20px] leading-7 text-light-on-surface">
              Pending Retailer Approvals
            </h2>
            <p className="text-[13px] text-light-on-surface-variant">
              Review submitted business profiles before activating their
              isolated portals.
            </p>
          </div>
          <Link
            to="/admin/approvals"
            className="text-[14px] font-semibold text-light-primary hover:underline"
          >
            View All Pending
          </Link>
        </div>

        {pendingItems.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 text-center text-[14px] text-light-on-surface-variant">
            No pending retailer approvals right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            {pendingItems.map((item) => {
              const location = [item.city, item.state]
                .filter(Boolean)
                .join(', ');
              const isBusy = activeBusyId === item.id;

              return (
                <article
                  key={item.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-md h-full"
                >
                  <header className="flex flex-col gap-1">
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <h3 className="text-[16px] font-semibold text-light-on-surface">
                        {item.name}
                      </h3>
                      <StatusBadge status={item.status} />
                    </div>
                    <p className="text-[13px] text-light-on-surface-variant">
                      {item.owner?.fullName || 'Unknown Owner'}
                      {location ? ` • ${location}` : ''}
                    </p>
                  </header>

                  <div className="flex flex-col gap-1 text-[13px] text-light-on-surface-variant">
                    <p>Retail Type: {item.businessType || 'Not specified'}</p>
                    <p className="tabular-nums">
                      Submitted {formatShortDate(item.createdAt)}
                    </p>
                  </div>

                  <footer className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleApprove(item)}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 text-[14px] font-semibold transition-colors duration-state-change cursor-pointer"
                    >
                      {isBusy ? 'Working...' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setRejectTarget(item)}
                      className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-error hover:bg-light-error-container disabled:opacity-60 text-[14px] font-semibold transition-colors duration-state-change cursor-pointer"
                    >
                      Reject
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Retailer Registrations Table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-md">
          <h2 className="font-headline font-bold text-[20px] leading-7 text-light-on-surface">
            Recent Retailer Registrations
          </h2>
          <Link
            to="/admin/retailers"
            className="text-[14px] font-semibold text-light-primary hover:underline"
          >
            View All Retailers
          </Link>
        </div>

        <div className="w-full overflow-x-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Retailer ID
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Business Name
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Owner
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Registered
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {recentRegistrations.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-gutter-md py-8 text-center text-[14px] text-light-on-surface-variant"
                  >
                    No retailer registrations yet.
                  </td>
                </tr>
              ) : (
                recentRegistrations.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <td className="px-gutter-md py-3 font-mono text-[12px] text-light-on-surface-variant">
                      {formatShortId(row.id)}
                    </td>
                    <td className="px-gutter-md py-3 text-[14px] font-medium text-light-on-surface">
                      {row.name}
                    </td>
                    <td className="px-gutter-md py-3 text-[14px] text-light-on-surface-variant">
                      {row.owner?.fullName || '—'}
                    </td>
                    <td className="px-gutter-md py-3 text-[14px] text-light-on-surface-variant tabular-nums">
                      {formatShortDate(row.createdAt)}
                    </td>
                    <td className="px-gutter-md py-3">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {rejectTarget && (
        <RejectModal
          businessName={rejectTarget.name}
          isSubmitting={rejectMutation.isPending}
          onConfirm={handleReject}
          onClose={() => setRejectTarget(null)}
        />
      )}
    </div>
  );
}
