import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { adminApi } from '../../api/admin.api';
import { ApiClientError } from '../../api/client';
import { RejectModal } from '../../components/admin/RejectModal';
import { RetailerDetailModal } from '../../components/admin/RetailerDetailModal';
import {
  formatShortDate,
  formatShortId,
  StatusBadge,
} from '../../components/admin/StatusBadge';
import type {
  DashboardStats,
  PaginationMeta,
  RetailerDetail,
  RetailerListItem,
} from '../../types/admin.types';
import type { OrganizationStatus } from '../../types/auth.types';
import type { AdminOutletContext } from './AdminPortal';

type StatusFilter = 'ALL' | OrganizationStatus;

export function AllRetailersPage() {
  const { refreshPendingCount } = useOutletContext<AdminOutletContext>();

  const [items, setItems] = useState<RetailerListItem[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [rejectTarget, setRejectTarget] = useState<RetailerListItem | null>(
    null
  );
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<RetailerDetail | null>(
    null
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadRetailers = useCallback(async () => {
    setError(null);
    setIsLoading(true);
    try {
      const [listData, dashData] = await Promise.all([
        adminApi.listOrganizations({
          status: statusFilter === 'ALL' ? undefined : statusFilter,
          search: debouncedSearch || undefined,
          page,
          limit: 10,
        }),
        adminApi.getDashboard(),
      ]);
      setItems(listData.items);
      setPagination(listData.pagination);
      setStats(dashData.stats);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load retailers.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, debouncedSearch, page]);

  useEffect(() => {
    void loadRetailers();
  }, [loadRetailers]);

  const openDetails = async (id: string) => {
    setDetailModalOpen(true);
    setDetailLoading(true);
    setSelectedDetail(null);
    try {
      const detail = await adminApi.getOrganizationById(id);
      setSelectedDetail(detail);
    } catch (err) {
      setDetailModalOpen(false);
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load retailer details.'
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const runAction = async (id: string, action: () => Promise<unknown>) => {
    setBusyId(id);
    setError(null);
    try {
      await action();
      await Promise.all([loadRetailers(), refreshPendingCount()]);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Action failed. Please try again.'
      );
    } finally {
      setBusyId(null);
    }
  };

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
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-light-error/30 bg-light-error-container px-4 py-3 text-[13px] text-light-on-error-container"
        >
          {error}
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
              {isLoading ? (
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
                  const isBusy = busyId === item.id;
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
                            onClick={() => void openDetails(item.id)}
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
                                  void runAction(item.id, () =>
                                    adminApi.approveOrganization(item.id)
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
                                void runAction(item.id, () =>
                                  adminApi.suspendOrganization(item.id)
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
                                void runAction(item.id, () =>
                                  adminApi.reactivateOrganization(item.id)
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
          isSubmitting={busyId === rejectTarget.id}
          onConfirm={async (reason) => {
            await runAction(rejectTarget.id, () =>
              adminApi.rejectOrganization(rejectTarget.id, reason)
            );
            setRejectTarget(null);
          }}
          onClose={() => setRejectTarget(null)}
        />
      )}

      {detailModalOpen && (
        <RetailerDetailModal
          retailer={selectedDetail}
          isLoading={detailLoading}
          onClose={() => setDetailModalOpen(false)}
        />
      )}
    </div>
  );
}
