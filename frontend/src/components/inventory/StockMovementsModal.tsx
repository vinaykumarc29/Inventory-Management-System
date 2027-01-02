import { useState } from 'react';
import { ApiClientError } from '../../api/client';
import { useProductMovements } from '../../hooks/useInventory';
import type { Product } from '../../types/inventory.types';
import {
  formatCurrency,
  formatNumber,
  formatShortDateTime,
} from '../../utils/formatters';

interface StockMovementsModalProps {
  product: Product;
  onClose: () => void;
}

export function StockMovementsModal({
  product,
  onClose,
}: StockMovementsModalProps) {
  const [page, setPage] = useState(1);
  const movementsQuery = useProductMovements(product.id, page);

  const items = movementsQuery.data?.items ?? [];
  const pagination = movementsQuery.data?.pagination ?? {
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movements-modal-title"
    >
      <div className="w-full max-w-3xl bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg p-6 flex flex-col gap-4 max-h-[90vh]">
        <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2
              id="movements-modal-title"
              className="font-headline font-bold text-[18px] text-light-on-surface"
            >
              Stock Movement History
            </h2>
            <p className="text-[13px] text-light-on-surface-variant mt-0.5">
              {product.name} •{' '}
              <span className="font-mono">{product.sku}</span> • Current:{' '}
              <span className="font-semibold text-light-on-surface tabular-nums">
                {formatNumber(product.quantity)} {product.unit}
              </span>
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

        <div className="overflow-y-auto overflow-x-auto border border-light-outline-variant rounded-xl flex-1">
          {movementsQuery.error ? (
            <div className="p-6 text-center text-[13px] text-light-error">
              {movementsQuery.error instanceof ApiClientError
                ? movementsQuery.error.message
                : 'Failed to load stock movements.'}
            </div>
          ) : movementsQuery.isLoading ? (
            <div className="p-8 text-center text-[14px] text-light-on-surface-variant">
              Loading stock movements...
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-[14px] text-light-on-surface-variant">
              No stock movements recorded yet for this product.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant sticky top-0">
                <tr>
                  <th className="px-3.5 py-2.5 text-[12px] font-semibold text-light-on-surface-variant">
                    Date
                  </th>
                  <th className="px-3.5 py-2.5 text-[12px] font-semibold text-light-on-surface-variant">
                    Type
                  </th>
                  <th className="px-3.5 py-2.5 text-right text-[12px] font-semibold text-light-on-surface-variant">
                    Change
                  </th>
                  <th className="px-3.5 py-2.5 text-right text-[12px] font-semibold text-light-on-surface-variant">
                    Stock
                  </th>
                  <th className="px-3.5 py-2.5 text-right text-[12px] font-semibold text-light-on-surface-variant">
                    Unit Cost
                  </th>
                  <th className="px-3.5 py-2.5 text-[12px] font-semibold text-light-on-surface-variant">
                    Reason & Actor
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-[13px]">
                {items.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3.5 py-2.5 text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatShortDateTime(m.occurredAt)}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[12px] text-light-on-surface whitespace-nowrap">
                      {m.movementType}
                    </td>
                    <td
                      className={`px-3.5 py-2.5 text-right font-semibold tabular-nums whitespace-nowrap ${
                        m.quantityChange > 0
                          ? 'text-success'
                          : 'text-light-error'
                      }`}
                    >
                      {m.quantityChange > 0 ? '+' : ''}
                      {formatNumber(m.quantityChange)} {product.unit}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatNumber(m.previousQuantity)} →{' '}
                      <span className="font-semibold text-light-on-surface">
                        {formatNumber(m.newQuantity)}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {m.unitCost !== null ? formatCurrency(m.unitCost) : '—'}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <p className="text-light-on-surface">{m.reason || '—'}</p>
                      <p className="text-[11px] text-light-on-surface-variant">
                        by {m.performedBy.fullName}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-light-outline-variant text-[13px]">
          <span className="text-light-on-surface-variant tabular-nums">
            Page {pagination.page} of {pagination.totalPages} ({pagination.total}{' '}
            entries)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg border border-light-outline-variant text-light-on-surface font-semibold disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded-lg border border-light-outline-variant text-light-on-surface font-semibold disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-light-primary text-light-on-primary font-semibold hover:bg-light-primary-container cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
