import type { RetailerDetail } from '../../types/admin.types';
import { formatShortDate, formatShortId } from '../../utils/formatters';
import { StatusBadge } from './StatusBadge';

interface RetailerDetailModalProps {
  retailer: RetailerDetail | null;
  isLoading: boolean;
  error?: string | null;
  onClose: () => void;
}

export function RetailerDetailModal({
  retailer,
  isLoading,
  error,
  onClose,
}: RetailerDetailModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="retailer-detail-title"
    >
      <div className="w-full max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
          <div>
            <h2
              id="retailer-detail-title"
              className="font-headline font-bold text-[20px] text-light-on-surface"
            >
              {retailer?.name ?? 'Retailer Details'}
            </h2>
            {retailer && (
              <div className="flex items-center gap-2 mt-1">
                <span className="font-mono text-[12px] text-light-on-surface-variant">
                  {formatShortId(retailer.id)}
                </span>
                <StatusBadge status={retailer.status} />
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-light-error/30 bg-light-error-container px-4 py-3 text-[13px] text-light-on-error-container"
          >
            {error}
          </div>
        ) : isLoading || !retailer ? (
          <div className="py-10 text-center text-[14px] text-light-on-surface-variant">
            Loading retailer details...
          </div>
        ) : (
          <div className="flex flex-col gap-5 text-[14px]">
            <section className="flex flex-col gap-2">
              <h3 className="text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Business Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4">
                <div>
                  <p className="text-[12px] text-light-on-surface-variant">
                    Business Type
                  </p>
                  <p className="font-semibold text-light-on-surface">
                    {retailer.businessType || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-light-on-surface-variant">
                    Business Email
                  </p>
                  <p className="font-semibold text-light-on-surface break-all">
                    {retailer.email}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-light-on-surface-variant">
                    Business Phone
                  </p>
                  <p className="font-semibold text-light-on-surface tabular-nums">
                    {retailer.phone || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-light-on-surface-variant">
                    Registered On
                  </p>
                  <p className="font-semibold text-light-on-surface tabular-nums">
                    {formatShortDate(retailer.createdAt)}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[12px] text-light-on-surface-variant">
                    Address
                  </p>
                  <p className="font-semibold text-light-on-surface">
                    {[
                      retailer.address,
                      retailer.city,
                      retailer.state,
                      retailer.postalCode,
                    ]
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </p>
                </div>
              </div>
            </section>

            {retailer.owner && (
              <section className="flex flex-col gap-2">
                <h3 className="text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                  Owner Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4">
                  <div>
                    <p className="text-[12px] text-light-on-surface-variant">
                      Full Name
                    </p>
                    <p className="font-semibold text-light-on-surface">
                      {retailer.owner.fullName || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-light-on-surface-variant">
                      Email
                    </p>
                    <p className="font-semibold text-light-on-surface break-all">
                      {retailer.owner.email || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-light-on-surface-variant">
                      Phone
                    </p>
                    <p className="font-semibold text-light-on-surface tabular-nums">
                      {retailer.owner.phone || '—'}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {(retailer.approvedBy || retailer.rejectionReason) && (
              <section className="flex flex-col gap-2">
                <h3 className="text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                  Review Decision
                </h3>
                <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 flex flex-col gap-2">
                  {retailer.approvedBy && (
                    <p className="text-[13px] text-light-on-surface-variant">
                      Reviewed by{' '}
                      <span className="font-semibold text-light-on-surface">
                        {retailer.approvedBy.fullName}
                      </span>
                      {retailer.approvedAt
                        ? ` on ${formatShortDate(retailer.approvedAt)}`
                        : ''}
                    </p>
                  )}
                  {retailer.rejectionReason && (
                    <div>
                      <p className="text-[12px] font-semibold text-light-error">
                        Rejection Reason
                      </p>
                      <p className="text-[13px] text-light-on-surface mt-0.5">
                        {retailer.rejectionReason}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
