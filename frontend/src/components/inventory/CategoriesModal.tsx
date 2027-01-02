import { useState, type FormEvent } from 'react';
import { ApiClientError } from '../../api/client';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
} from '../../hooks/useInventory';
import type { Category } from '../../types/inventory.types';
import { categoryFormSchema } from '../../validators/inventory.validator';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface CategoriesModalProps {
  onClose: () => void;
}

export function CategoriesModal({ onClose }: CategoriesModalProps) {
  const categoriesQuery = useCategories();
  const createMutation = useCreateCategory();
  const deleteMutation = useDeleteCategory();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null
  );

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const parsed = categoryFormSchema.safeParse({ name, description });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? 'Invalid category input');
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: parsed.data.name,
        description: parsed.data.description || undefined,
      });
      setName('');
      setDescription('');
    } catch (err) {
      setFormError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to create category.'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return;
    setFormError(null);
    try {
      await deleteMutation.mutateAsync(categoryToDelete.id);
      setCategoryToDelete(null);
    } catch (err) {
      setCategoryToDelete(null);
      setFormError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to delete category.'
      );
    }
  };

  const categories = categoriesQuery.data ?? [];

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="categories-modal-title"
      >
        <div className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl shadow-lg p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
            <div>
              <h2
                id="categories-modal-title"
                className="font-headline font-bold text-[18px] text-light-on-surface"
              >
                Manage Categories
              </h2>
              <p className="text-[13px] text-light-on-surface-variant mt-0.5">
                Organize your products into categories for faster filtering.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-1 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                close
              </span>
            </button>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-light-error/30 bg-light-error-container px-3.5 py-2.5 text-[13px] text-light-on-error-container"
            >
              {formError}
            </div>
          )}

          <form
            onSubmit={handleCreate}
            noValidate
            className="flex flex-col gap-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Category Name *
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Beverages"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Description (Optional)
                </span>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short note"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-light-primary-container disabled:opacity-60 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  add
                </span>
                <span>
                  {createMutation.isPending ? 'Adding...' : 'Add Category'}
                </span>
              </button>
            </div>
          </form>

          <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Existing Categories ({categories.length})
              </h3>
              <p className="text-[12px] text-light-on-surface-variant mt-0.5">
                Categories with assigned products cannot be deleted. Move
                products to another category first.
              </p>
            </div>

            {categoriesQuery.isLoading ? (
              <p className="text-[13px] text-light-on-surface-variant py-4 text-center">
                Loading categories...
              </p>
            ) : categories.length === 0 ? (
              <p className="text-[13px] text-light-on-surface-variant py-4 text-center">
                No categories yet. Add your first category above.
              </p>
            ) : (
              <ul className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-xl overflow-visible">
                {categories.map((cat) => {
                  const archivedCount = Math.max(
                    0,
                    cat.totalProductCount - cat.productCount
                  );
                  const isInUse = cat.totalProductCount > 0;
                  const disabledReason =
                    cat.productCount > 0
                      ? `Cannot delete: ${cat.productCount} active product${cat.productCount === 1 ? '' : 's'} assigned`
                      : `Cannot delete: ${archivedCount} archived product${archivedCount === 1 ? '' : 's'} assigned`;

                  return (
                    <li
                      key={cat.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-light-surface-container-lowest first:rounded-t-xl last:rounded-b-xl"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-light-on-surface truncate">
                          {cat.name}
                        </p>
                        <p className="text-[12px] text-light-on-surface-variant truncate">
                          {cat.productCount} active product
                          {cat.productCount === 1 ? '' : 's'}
                          {archivedCount > 0
                            ? ` (${archivedCount} archived)`
                            : ''}
                          {cat.description ? ` • ${cat.description}` : ''}
                        </p>
                        {isInUse && (
                          <p className="text-[11px] text-light-on-surface-variant/85 mt-0.5 flex items-center gap-1">
                            <span
                              className="material-symbols-outlined text-[13px]"
                              aria-hidden="true"
                            >
                              lock
                            </span>
                            <span>{disabledReason}</span>
                          </p>
                        )}
                      </div>

                      <div className="relative group shrink-0">
                        <button
                          type="button"
                          disabled={isInUse || deleteMutation.isPending}
                          aria-label={
                            isInUse
                              ? disabledReason
                              : `Delete ${cat.name} category`
                          }
                          onClick={() => setCategoryToDelete(cat)}
                          className="p-1.5 rounded-lg text-light-error hover:bg-light-error-container disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            delete
                          </span>
                        </button>
                        {isInUse && (
                          <span
                            role="tooltip"
                            className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 absolute right-0 bottom-full mb-1.5 w-52 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-[11px] leading-snug text-light-on-surface shadow-md z-30"
                          >
                            {disabledReason}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(categoryToDelete)}
        title="Delete Category?"
        description={
          <>
            Are you sure you want to delete{' '}
            <span className="font-semibold text-light-on-surface">
              {categoryToDelete?.name}
            </span>
            ? This action cannot be undone.
          </>
        }
        confirmLabel="Yes, Delete"
        cancelLabel="No, Keep"
        variant="danger"
        icon="delete"
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setCategoryToDelete(null)}
      />
    </>
  );
}
