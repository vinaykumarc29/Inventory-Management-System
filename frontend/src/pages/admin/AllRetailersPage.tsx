import { useEffect, useState } from 'react';
import { ApiClientError } from '../../api/client';
import { RejectModal } from '../../components/admin/RejectModal';
import { RetailerDetailModal } from '../../components/admin/RetailerDetailModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { formatShortDate, formatShortId } from '../../utils/formatters';
import {
  useAdminDashboard,
  useAdminOrganizationDetail,
  useAdminOrganizations,
  useApproveRetailer,
  useReactivateRetailer,
  useRejectRetailer,
  useSuspendRetailer,
} from '../../hooks/useAdmin';
import type { RetailerListItem } from '../../types/admin.types';
import type { OrganizationStatus } from '../../types/auth.types';

type StatusFilter = 'ALL' | OrganizationStatus;

export function AllRetailersPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [actionError, setActionError] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<RetailerListItem | null>(
    null
  );
  const [detailId, setDetailId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const listQuery = useAdminOrganizations({
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    search: debouncedSearch || undefined,
    page,
    limit: 10,
  });
  const dashboardQuery = useAdminDashboard();
  const detailQuery = useAdminOrganizationDetail(detailId);

  const approveMutation = useApproveRetailer();
  const rejectMutation = useRejectRetailer();
  const suspendMutation = useSuspendRetailer();
  const reactivateMutation = useReactivateRetailer();

  const runAction = async (action: () => Promise<unknown>) => {
    setActionError(null);
    try {
      await action();
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : 'Action failed. Please try again.'
      );
    }
  };

  const activeBusyId =
    (approveMutation.isPending ? approveMutation.variables : null) ||
    (rejectMutation.isPending ? rejectMutation.variables?.id : null) ||
    (suspendMutation.isPending ? suspendMutation.variables : null) ||
    (reactivateMutation.isPending ? reactivateMutation.variables : null);

  const stats = dashboardQuery.data?.stats;
  const items = listQuery.data?.items ?? [];
  const pagination = listQuery.data?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  };

  const errorMessage =
    actionError ||
    (listQuery.error instanceof ApiClientError
      ? listQuery.error.message
      : listQuery.error
        ? 'Failed to load retailers.'
        : null);

  const filterTabs: Array<{
    key: StatusFilter;
    label: string;
    count?: number;
  }> = [
    { key: 'ALL', label: 'All', count: stats?.total },
    { key: 'APPROVED', label: 'Approved', count: stats?.approved },
    { key: 'PENDING', label: 'Pending', count: stats?.pending },
    { key: 'SUSPENDED', label: 'Suspended', count: stats?.suspended },
    { key: 'REJECTED', label: 'Rejected', count: stats?.rejected },
  ];

  return (
    <div className="flex flex-col gap-gutter-lg">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-light-error/30 bg-light-error-container px-4 py-3 text-[13px] text-light-on-error-container"
        >
          {errorMessage}
        </div>
      )}

      <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
        {/* Search & Filter Toolbar */}
        <div className="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by retailer, business name, or email..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            {filterTabs.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setStatusFilter(tab.key);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-semibold tabular-nums transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {tab.label}
                  {tab.count !== undefined ? ` (${tab.count})` : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Retailer ID
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Retailer & Business
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Contact
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Registered
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Account Status
                </th>
                <th className="px-gutter-md py-3 text-right text-[12px] font-semibold text-light-on-surface-variant">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {listQuery.isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-gutter-md py-10 text-center text-[14px] text-light-on-surface-variant"
                  >
                    Loading retailers...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-gutter-md py-10 text-center text-[14px] text-light-on-surface-variant"
                  >
                    No retailers match the current filter.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isBusy = activeBusyId === item.id;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-md py-3 font-mono text-[12px] text-light-on-surface-variant">
                        {formatShortId(item.id)}
                      </td>
                      <td className="px-gutter-md py-3">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-semibold text-light-on-surface">
                            {item.name}
                          </span>
                          <span className="text-[13px] text-light-on-surface-variant">
                            {item.owner?.fullName || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-md py-3">
                        <div className="flex flex-col">
                          <span className="text-[13px] text-light-on-surface">
                            {item.owner?.email || item.email}
                          </span>
                          <span className="text-[13px] text-light-on-surface-variant tabular-nums">
                            {item.phone || item.owner?.phone || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-md py-3 text-[14px] text-light-on-surface-variant tabular-nums">
                        {formatShortDate(item.createdAt)}
                      </td>
                      <td className="px-gutter-md py-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-gutter-md py-3 text-right">
                        <div className="inline-flex items-center gap-gutter-xs">
                          <button
                            type="button"
                            onClick={() => setDetailId(item.id)}
                            className="px-2.5 py-1 rounded-lg border border-light-outline-variant text-light-on-surface text-[12px] font-semibold hover:bg-light-surface-container-low cursor-pointer"
                          >
                            Details
                          </button>

                          {item.status === 'PENDING' && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  void runAction(() =>
                                    approveMutation.mutateAsync(item.id)
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg bg-light-primary text-light-on-primary text-[12px] font-semibold hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setRejectTarget(item)}
                                className="px-2.5 py-1 rounded-lg border border-light-outline-variant text-light-error text-[12px] font-semibold hover:bg-light-error-container disabled:opacity-60 cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {item.status === 'APPROVED' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void runAction(() =>
                                  suspendMutation.mutateAsync(item.id)
                                )
                              }
                              className="px-2.5 py-1 rounded-lg border border-light-outline-variant text-light-error text-[12px] font-semibold hover:bg-light-error-container disabled:opacity-60 cursor-pointer"
                            >
                              Suspend
                            </button>
                          )}

                          {item.status === 'SUSPENDED' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                void runAction(() =>
                                  reactivateMutation.mutateAsync(item.id)
                                )
                              }
                              className="px-2.5 py-1 rounded-lg bg-light-primary text-light-on-primary text-[12px] font-semibold hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
                            >
                              Reactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-gutter-md py-3 border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-4 text-[13px] text-light-on-surface-variant">
          <span className="tabular-nums">
            Showing page {pagination.page} of {pagination.totalPages} (
            {pagination.total} total)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-semibold disabled:opacity-50 hover:bg-light-surface-container cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-semibold disabled:opacity-50 hover:bg-light-surface-container cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {rejectTarget && (
        <RejectModal
          businessName={rejectTarget.name}
          isSubmitting={rejectMutation.isPending}
          onConfirm={async (reason) => {
            await runAction(async () => {
              await rejectMutation.mutateAsync({ id: rejectTarget.id, reason });
              setRejectTarget(null);
            });
          }}
          onClose={() => setRejectTarget(null)}
        />
      )}

      {detailId && (
        <RetailerDetailModal
          retailer={detailQuery.data ?? null}
          isLoading={detailQuery.isLoading}
          error={
            detailQuery.error instanceof ApiClientError
              ? detailQuery.error.message
              : detailQuery.error
                ? 'Failed to load retailer details.'
                : null
          }
          onClose={() => setDetailId(null)}
        />
      )}
    </div>
  );
}
