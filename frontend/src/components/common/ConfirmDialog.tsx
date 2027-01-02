import { useEffect, type ReactNode } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  icon?: string;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Yes, Confirm',
  cancelLabel = 'No, Cancel',
  variant = 'primary',
  icon,
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, isLoading, onCancel]);

  if (!open) return null;

  const isDanger = variant === 'danger';
  const resolvedIcon = icon ?? (isDanger ? 'warning' : 'help');

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-description"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          onCancel();
        }
      }}
    >
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-xl p-6 flex flex-col gap-5">
        <div className="flex items-start gap-3.5">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isDanger
                ? 'bg-light-error-container text-light-error'
                : 'bg-light-primary/10 text-light-primary'
            }`}
          >
            <span
              className="material-symbols-outlined text-[22px]"
              aria-hidden="true"
            >
              {resolvedIcon}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h2
              id="confirm-dialog-title"
              className="font-headline font-bold text-[17px] text-light-on-surface"
            >
              {title}
            </h2>
            <div
              id="confirm-dialog-description"
              className="text-[13px] leading-relaxed text-light-on-surface-variant mt-1"
            >
              {description}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50 transition-colors duration-state-change cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={() => void onConfirm()}
            className={`px-4 py-2 rounded-lg text-[14px] font-semibold disabled:opacity-60 transition-colors duration-state-change cursor-pointer ${
              isDanger
                ? 'bg-light-error text-white hover:bg-light-error/90'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            {isLoading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
