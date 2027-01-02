import type { StockStatus } from '../../types/inventory.types';

const STOCK_STATUS_STYLES: Record<
  StockStatus,
  { label: string; container: string; dot: string }
> = {
  IN_STOCK: {
    label: 'In Stock',
    container: 'bg-success-container text-on-success-container',
    dot: 'bg-success',
  },
  LOW_STOCK: {
    label: 'Low Stock',
    container: 'bg-warning-container text-on-warning-container',
    dot: 'bg-warning',
  },
  OUT_OF_STOCK: {
    label: 'Out of Stock',
    container: 'bg-light-error-container text-light-on-error-container',
    dot: 'bg-light-error',
  },
};

export function StockStatusBadge({ status }: { status: StockStatus }) {
  const style = STOCK_STATUS_STYLES[status];
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-semibold whitespace-nowrap ${style.container}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
        aria-hidden="true"
      />
      <span>{style.label}</span>
    </span>
  );
}
