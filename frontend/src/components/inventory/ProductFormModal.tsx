import { useState, type FormEvent } from 'react';
import { ApiClientError } from '../../api/client';
import { useCreateProduct, useUpdateProduct } from '../../hooks/useInventory';
import type { Category, Product } from '../../types/inventory.types';
import { extractFieldErrors } from '../../validators/auth.validator';
import {
  productFormSchema,
  type ProductFormValues,
} from '../../validators/inventory.validator';

const UNIT_OPTIONS = ['pcs', 'kg', 'g', 'L', 'ml', 'boxes', 'packs'];

const inputClass = (hasError?: boolean) =>
  `w-full px-3 py-2 rounded-lg border bg-light-surface-container-lowest text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-1 ${
    hasError
      ? 'border-light-error focus:border-light-error focus:ring-light-error'
      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
  }`;

interface ProductFormModalProps {
  categories: Category[];
  product?: Product | null;
  onClose: () => void;
}

export function ProductFormModal({
  categories,
  product,
  onClose,
}: ProductFormModalProps) {
  const isEditing = Boolean(product);
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const [form, setForm] = useState({
    categoryId: product?.categoryId ?? categories[0]?.id ?? '',
    name: product?.name ?? '',
    brand: product?.brand ?? '',
    sku: product?.sku ?? '',
    description: product?.description ?? '',
    purchasePrice: product ? String(product.purchasePrice) : '',
    sellingPrice: product ? String(product.sellingPrice) : '',
    quantity: product ? String(product.quantity) : '0',
    unit: product?.unit ?? 'pcs',
    lowStockThreshold: product ? String(product.lowStockThreshold) : '10',
  });

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ProductFormValues, string>>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [skuTooltipOpen, setSkuTooltipOpen] = useState(false);

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const parsed = productFormSchema.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(
        extractFieldErrors<ProductFormValues>(parsed.error.issues)
      );
      return;
    }

    setFieldErrors({});
    const valid = parsed.data;

    try {
      if (product) {
        await updateMutation.mutateAsync({
          id: product.id,
          payload: {
            categoryId: valid.categoryId,
            name: valid.name,
            brand: valid.brand || null,
            sku: valid.sku || product.sku,
            description: valid.description || null,
            purchasePrice: valid.purchasePrice,
            sellingPrice: valid.sellingPrice,
            unit: valid.unit,
            lowStockThreshold: valid.lowStockThreshold,
          },
        });
      } else {
        await createMutation.mutateAsync({
          categoryId: valid.categoryId,
          name: valid.name,
          brand: valid.brand || undefined,
          sku: valid.sku,
          description: valid.description || undefined,
          purchasePrice: valid.purchasePrice,
          sellingPrice: valid.sellingPrice,
          quantity: valid.quantity,
          unit: valid.unit,
          lowStockThreshold: valid.lowStockThreshold,
        });
      }
      onClose();
    } catch (err) {
      setServerError(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to save product right now.'
      );
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="w-full max-w-2xl bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
          <div>
            <h2
              id="product-modal-title"
              className="font-headline font-bold text-[18px] text-light-on-surface"
            >
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-[13px] text-light-on-surface-variant mt-0.5">
              {isEditing
                ? 'Update product details, pricing, or low-stock threshold. Use Restock or Adjust to change stock quantity.'
                : 'Register a product in your catalog. Initial stock automatically records an Opening Stock movement.'}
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

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-light-error/30 bg-light-error-container px-3.5 py-2.5 text-[13px] text-light-on-error-container"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Product Name *
              </span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Single-Origin Arabica Beans"
                className={inputClass(Boolean(fieldErrors.name))}
              />
              {fieldErrors.name && (
                <span className="text-[12px] text-light-error">
                  {fieldErrors.name}
                </span>
              )}
            </label>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="product-sku-input"
                  className="text-[12px] font-semibold text-light-on-surface"
                >
                  {isEditing ? 'SKU' : 'SKU (Optional)'}
                </label>
                <div
                  className="relative inline-flex items-center"
                  onMouseEnter={() => setSkuTooltipOpen(true)}
                  onMouseLeave={() => setSkuTooltipOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setSkuTooltipOpen((prev) => !prev)}
                    aria-label="What is SKU?"
                    aria-expanded={skuTooltipOpen}
                    className="inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-primary transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      info
                    </span>
                  </button>
                  {skuTooltipOpen && (
                    <div
                      role="tooltip"
                      className="absolute right-0 sm:left-1/2 sm:-translate-x-1/2 bottom-full mb-2 w-64 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-3 shadow-lg text-[12px] leading-relaxed text-light-on-surface-variant z-30"
                    >
                      <p className="font-semibold text-light-on-surface mb-0.5">
                        Stock Keeping Unit (SKU)
                      </p>
                      <p>
                        A short unique code used to identify each product on
                        invoices and CSV imports. Leave blank to auto-generate
                        one (e.g.{' '}
                        <span className="font-mono text-light-on-surface">
                          ORG-7K4P
                        </span>
                        ).
                      </p>
                    </div>
                  )}
                </div>
              </div>
              <input
                id="product-sku-input"
                type="text"
                value={form.sku}
                onChange={(e) => updateField('sku', e.target.value)}
                placeholder="e.g. MILK-1L"
                className={`${inputClass(Boolean(fieldErrors.sku))} font-mono`}
              />
              {fieldErrors.sku && (
                <span className="text-[12px] text-light-error">
                  {fieldErrors.sku}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Category *
              </span>
              <select
                value={form.categoryId}
                onChange={(e) => updateField('categoryId', e.target.value)}
                className={inputClass(Boolean(fieldErrors.categoryId))}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {fieldErrors.categoryId && (
                <span className="text-[12px] text-light-error">
                  {fieldErrors.categoryId}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Brand (Optional)
              </span>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => updateField('brand', e.target.value)}
                placeholder="RoastCraft"
                className={inputClass(Boolean(fieldErrors.brand))}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Purchase Price (₹) *
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.purchasePrice}
                onChange={(e) => updateField('purchasePrice', e.target.value)}
                placeholder="18.00"
                className={`${inputClass(Boolean(fieldErrors.purchasePrice))} tabular-nums`}
              />
              {fieldErrors.purchasePrice && (
                <span className="text-[12px] text-light-error">
                  {fieldErrors.purchasePrice}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Selling Price (₹) *
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.sellingPrice}
                onChange={(e) => updateField('sellingPrice', e.target.value)}
                placeholder="28.00"
                className={`${inputClass(Boolean(fieldErrors.sellingPrice))} tabular-nums`}
              />
              {fieldErrors.sellingPrice && (
                <span className="text-[12px] text-light-error">
                  {fieldErrors.sellingPrice}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Unit *
              </span>
              <select
                value={form.unit}
                onChange={(e) => updateField('unit', e.target.value)}
                className={inputClass(Boolean(fieldErrors.unit))}
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!isEditing && (
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Opening Stock Quantity *
                </span>
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={form.quantity}
                  onChange={(e) => updateField('quantity', e.target.value)}
                  className={`${inputClass(Boolean(fieldErrors.quantity))} tabular-nums`}
                />
                {fieldErrors.quantity && (
                  <span className="text-[12px] text-light-error">
                    {fieldErrors.quantity}
                  </span>
                )}
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Low-Stock Alert Threshold *
              </span>
              <input
                type="number"
                step="any"
                min="0"
                value={form.lowStockThreshold}
                onChange={(e) =>
                  updateField('lowStockThreshold', e.target.value)
                }
                className={`${inputClass(Boolean(fieldErrors.lowStockThreshold))} tabular-nums`}
              />
              {fieldErrors.lowStockThreshold && (
                <span className="text-[12px] text-light-error">
                  {fieldErrors.lowStockThreshold}
                </span>
              )}
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-semibold text-light-on-surface">
              Description (Optional)
            </span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Optional product notes..."
              className={inputClass(Boolean(fieldErrors.description))}
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg border border-light-outline-variant text-[14px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
