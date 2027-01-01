import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { adminApi } from '../../api/admin.api';
import { ApiClientError } from '../../api/client';
import { RejectModal } from '../../components/admin/RejectModal';
import { RetailerDetailModal } from '../../components/admin/RetailerDetailModal';
import {
  formatShortDate,
  StatusBadge,
} from '../../components/admin/StatusBadge';
import type {
  RetailerDetail,
  RetailerListItem,
} from '../../types/admin.types';
import type { AdminOutletContext } from './AdminPortal';

export function PendingApprovalsPage() {
  const { refreshPendingCount } = useOutletContext<AdminOutletContext>();

  const [items, setItems] = useState<RetailerListItem[]>([]);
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

  const loadPending = useCallback(async () => {
    setError(null);
    setIsLoading(true);
    try {
      const data = await adminApi.listOrganizations({
        status: 'PENDING',
        page: 1,
        limit: 50,
      });
      setItems(data.items);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load pending approvals.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPending();
  }, [loadPending]);

  const handleApprove = async (item: RetailerListItem) => {
    setBusyId(item.id);
    setError(null);
    try {
      await adminApi.approveOrganization(item.id);
      await Promise.all([loadPending(), refreshPendingCount()]);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to approve retailer.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return;
    setBusyId(rejectTarget.id);
    setError(null);
    try {
      await adminApi.rejectOrganization(rejectTarget.id, reason);
      setRejectTarget(null);
      await Promise.all([loadPending(), refreshPendingCount()]);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to reject retailer.'
      );
    } finally {
      setBusyId(null);
    }
  };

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

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <p className="text-[14px] text-light-on-surface-variant">
          Approve verified retailers to activate their business portal, or
          reject with a reason explaining what needs to be fixed.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-light-error/30 bg-light-error-container px-4 py-3 text-[13px] text-light-on-error-container"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="py-12 text-center text-[14px] text-light-on-surface-variant">
          Loading pending applications...
        </div>
      ) : items.length === 0 ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-10 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-success-container text-success flex items-center justify-center">
            <span className="material-symbols-outlined text-[26px]">
              check_circle
            </span>
          </div>
          <h2 className="font-headline font-bold text-[18px] text-light-on-surface">
            All caught up
          </h2>
          <p className="text-[14px] text-light-on-surface-variant max-w-md">
            There are currently no pending retailer registrations waiting for
            review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          {items.map((item) => {
            const location = [item.city, item.state].filter(Boolean).join(', ');
            const isBusy = busyId === item.id;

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
                  <p className="truncate">
                    Email: {item.owner?.email || item.email}
                  </p>
                  <p className="tabular-nums">
                    Submitted {formatShortDate(item.createdAt)}
                  </p>
                </div>

                <footer className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void handleApprove(item)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 text-[13px] font-semibold transition-colors duration-state-change cursor-pointer"
                  >
                    {isBusy ? 'Working...' : 'Approve'}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setRejectTarget(item)}
                    className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-light-error hover:bg-light-error-container disabled:opacity-60 text-[13px] font-semibold transition-colors duration-state-change cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => void openDetails(item.id)}
                    aria-label={`View details for ${item.name}`}
                    className="p-1.5 rounded-lg border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      visibility
                    </span>
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {rejectTarget && (
        <RejectModal
          businessName={rejectTarget.name}
          isSubmitting={busyId === rejectTarget.id}
          onConfirm={handleReject}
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
