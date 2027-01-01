import { useState, type FormEvent } from 'react';
import { z } from 'zod';

const rejectionSchema = z
  .string()
  .trim()
  .min(5, 'Rejection reason must be at least 5 characters')
  .max(500, 'Rejection reason must be at most 500 characters');

interface RejectModalProps {
  businessName: string;
  isSubmitting: boolean;
  onConfirm: (reason: string) => Promise<void>;
  onClose: () => void;
}

export function RejectModal({
  businessName,
  isSubmitting,
  onConfirm,
  onClose,
}: RejectModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = rejectionSchema.safeParse(reason);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid reason');
      return;
    }
    setError(null);
    await onConfirm(parsed.data);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reject-modal-title"
    >
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="reject-modal-title"
              className="font-headline font-bold text-[18px] text-light-on-surface"
            >
              Reject Retailer Application
            </h2>
            <p className="text-[13px] text-light-on-surface-variant mt-0.5">
              Provide a clear reason for rejecting{' '}
              <span className="font-semibold text-light-on-surface">
                {businessName}
              </span>
              . The retailer will see this on their Registration Status page.
            </p>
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

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[12px] font-semibold text-light-on-surface">
              Rejection Reason *
            </span>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Incomplete business address or unverifiable contact details."
              className={`w-full px-3 py-2 rounded-lg border bg-light-surface-container-lowest text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-1 ${
                error
                  ? 'border-light-error focus:border-light-error focus:ring-light-error'
                  : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
              }`}
            />
            {error && (
              <span className="text-[12px] text-light-error">{error}</span>
            )}
          </label>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-light-outline-variant text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-light-error text-light-on-error text-[14px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {isSubmitting ? 'Rejecting...' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
