import { useState, type FormEvent } from 'react';
import { ApiClientError } from '../../api/client';
import { useRestockProduct } from '../../hooks/useInventory';
import type { Product } from '../../types/inventory.types';
import { formatNumber } from '../../utils/formatters';
import { restockFormSchema } from '../../validators/inventory.validator';

interface RestockModalProps {
  product: Product;
  onClose: () => void;
}

export function RestockModal({ product, onClose }: RestockModalProps) {
  const restockMutation = useRestockProduct();

  const [quantity, setQuantity] = useState('');
  const [purchasePrice, setPurchasePrice] = useState(
    String(product.purchasePrice)
  );
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const parsedQty = Number(quantity);
  const projectedQty =
    Number.isFinite(parsedQty) && parsedQty > 0
      ? product.quantity + parsedQty
      : product.quantity;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const parsed = restockFormSchema.safeParse({
      quantity,
      purchasePrice,
      reason,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid restock input');
      return;
    }

    try {
      await restockMutation.mutateAsync({
        id: product.id,
        payload: {
          quantity: parsed.data.quantity,
          purchasePrice: parsed.data.purchasePrice,
          reason: parsed.data.reason || undefined,
        },
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to restock product.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restock-modal-title"
    >
      <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div>
            <h2
              id="restock-modal-title"
              className="font-headline font-bold text-[18px] text-light-on-surface"
            >
              Restock Product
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
          <span className="text-light-on-surface-variant">Stock Change</span>
          <span className="font-semibold tabular-nums text-light-on-surface">
            {formatNumber(product.quantity)} {product.unit} →{' '}
            <span className="text-success">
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
              Quantity to Add ({product.unit}) *
            </span>
            <input
              type="number"
              step="any"
              min="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 25"
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface">
              Unit Purchase Cost (₹) *
            </span>
            <input
              type="number"
              step="0.01"
              min="0"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface">
              Note / Supplier Reference (Optional)
            </span>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Weekly distributor delivery"
              className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              disabled={restockMutation.isPending}
              className="px-4 py-2 rounded-lg border border-light-outline-variant text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={restockMutation.isPending}
              className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              {restockMutation.isPending ? 'Restocking...' : 'Confirm Restock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
