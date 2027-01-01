import type { OrganizationStatus } from '../../types/auth.types';

const STATUS_STYLES: Record<
  OrganizationStatus,
  { label: string; container: string; dot: string }
> = {
  PENDING: {
    label: 'Pending',
    container: 'bg-warning-container text-on-warning-container',
    dot: 'bg-warning',
  },
  APPROVED: {
    label: 'Approved',
    container: 'bg-success-container text-on-success-container',
    dot: 'bg-success',
  },
  REJECTED: {
    label: 'Rejected',
    container: 'bg-light-error-container text-light-on-error-container',
    dot: 'bg-light-error',
  },
  SUSPENDED: {
    label: 'Suspended',
    container: 'bg-light-error-container text-light-on-error-container',
    dot: 'bg-light-error',
  },
};

export function StatusBadge({ status }: { status: OrganizationStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-semibold shrink-0 ${style.container}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
        aria-hidden="true"
      />
      <span>{style.label}</span>
    </span>
  );
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatShortId(uuid: string): string {
  return `RET-${uuid.slice(0, 6).toUpperCase()}`;
}
