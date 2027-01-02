import { useState, type FormEvent } from 'react';
import { ApiClientError } from '../../api/client';
import { useAdjustStock } from '../../hooks/useInventory';
import type {
  AdjustmentMovementType,
  Product,
} from '../../types/inventory.types';
import { formatNumber } from '../../utils/formatters';
import { adjustStockFormSchema } from '../../validators/inventory.validator';

const ADJUSTMENT_TYPES: Array<{
  value: AdjustmentMovementType;
  label: string;
}> = [
  { value: 'ADJUSTMENT_OUT', label: 'Manual Deduction (Stock Out)' },
  { value: 'DAMAGED', label: 'Damaged Goods (-)' },
  { value: 'EXPIRED', label: 'Expired Stock (-)' },
  { value: 'ADJUSTMENT_IN', label: 'Manual Addition (Stock In +)' },
];

interface AdjustStockModalProps {
  product: Product;
  onClose: () => void;
}

export function AdjustStockModal({ product, onClose }: AdjustStockModalProps) {
  const adjustMutation = useAdjustStock();

  const [movementType, setMovementType] =
    useState<AdjustmentMovementType>('ADJUSTMENT_OUT');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const parsedQty = Number(quantity);
  const delta =
    Number.isFinite(parsedQty) && parsedQty > 0
      ? movementType === 'ADJUSTMENT_IN'
        ? parsedQty
        : -parsedQty
      : 0;
  const projectedQty = product.quantity + delta;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const parsed = adjustStockFormSchema.safeParse({
      movementType,
      quantity,
      reason,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid adjustment input');
      return;
    }

    try {
      await adjustMutation.mutateAsync({
        id: product.id,
        payload: parsed.data,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Failed to adjust stock.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adjust-modal-title"
    >
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2
              id="adjust-modal-title"
              className="font-headline font-bold text-[18px] text-light-on-surface"
            >
              Adjust Stock
            </h2>
            <p className="text-[13px] text-light-on-surface-variant mt-0.5">
              {product.name} ({product.sku})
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

        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant px-4 py-3 flex items-center justify-between text-[13px]">
          <span className="text-light-on-surface-variant">Projected Stock</span>
          <span className="font-semibold tabular-nums text-light-on-surface">
            {formatNumber(product.quantity)} {product.unit} →{' '}
            <span
              className={
                projectedQty < 0
                  ? 'text-light-error'
                  : delta >= 0
                    ? 'text-success'
                    : 'text-warning'
              }
            >
              {formatNumber(projectedQty)} {product.unit}
            </span>
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-light-error/30 bg-light-error-container px-3.5 py-2.5 text-[13px] text-light-on-error-container"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface">
              Adjustment Type *
            </span>
            <select
              value={movementType}
              onChange={(e) =>
                setMovementType(e.target.value as AdjustmentMovementType)
              }
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {ADJUSTMENT_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface">
              Quantity ({product.unit}) *
            </span>
            <input
              type="number"
              step="any"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 5"
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface">
              Reason *
            </span>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. 2 bottles broken during shelf restocking"
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              disabled={adjustMutation.isPending}
              className="px-4 py-2 rounded-lg border border-light-outline-variant text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adjustMutation.isPending}
              className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              {adjustMutation.isPending ? 'Saving...' : 'Apply Adjustment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
