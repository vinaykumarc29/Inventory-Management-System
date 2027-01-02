import { useEffect, useRef, useState } from 'react';
import { ApiClientError } from '../../api/client';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { AdjustStockModal } from '../../components/inventory/AdjustStockModal';
import { CategoriesModal } from '../../components/inventory/CategoriesModal';
import { ProductFormModal } from '../../components/inventory/ProductFormModal';
import { RestockModal } from '../../components/inventory/RestockModal';
import { StockMovementsModal } from '../../components/inventory/StockMovementsModal';
import { StockStatusBadge } from '../../components/inventory/StockStatusBadge';
import {
  useCategories,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from '../../hooks/useInventory';
import type {
  Product,
  ProductStatus,
  StockStatusFilter,
} from '../../types/inventory.types';
import { formatCurrency, formatNumber } from '../../utils/formatters';

interface ProductActionsMenuProps {
  product: Product;
  onEdit: (product: Product) => void;
  onHistory: (product: Product) => void;
  onToggleArchive: (product: Product) => void;
  onDelete: (product: Product) => void;
}

function ProductActionsMenu({
  product,
  onEdit,
  onHistory,
  onToggleArchive,
  onDelete,
}: ProductActionsMenuProps) {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top?: number;
    bottom?: number;
    right: number;
  } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        menuRef.current?.contains(target) ||
        buttonRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    const handleClose = () => setOpen(false);

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
    };
  }, [open]);

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }

    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    const openUpward = window.innerHeight - rect.bottom < 185;
    const right = Math.max(8, window.innerWidth - rect.right);

    setMenuPos(
      openUpward
        ? { bottom: window.innerHeight - rect.top + 6, right }
        : { top: rect.bottom + 6, right }
    );
    setOpen(true);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        title="More actions"
        aria-label={`More actions for ${product.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={handleToggle}
        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface transition-colors duration-state-change cursor-pointer"
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          more_vert
        </span>
      </button>

      {open && menuPos && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`Actions for ${product.name}`}
          style={{
            top: menuPos.top,
            bottom: menuPos.bottom,
            right: menuPos.right,
          }}
          className="fixed z-50 w-40 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit(product);
            }}
            className="w-full px-3 py-2 text-left text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low flex items-center gap-2 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[16px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              edit
            </span>
            <span>Edit</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onHistory(product);
            }}
            className="w-full px-3 py-2 text-left text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low flex items-center gap-2 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[16px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              history
            </span>
            <span>History</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onToggleArchive(product);
            }}
            className="w-full px-3 py-2 text-left text-[13px] font-medium text-light-on-surface hover:bg-light-surface-container-low flex items-center gap-2 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[16px] text-light-on-surface-variant"
              aria-hidden="true"
            >
              {product.status === 'ACTIVE' ? 'archive' : 'unarchive'}
            </span>
            <span>{product.status === 'ACTIVE' ? 'Archive' : 'Restore'}</span>
          </button>

          <div
            role="separator"
            className="my-1 border-t border-light-outline-variant"
          />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete(product);
            }}
            className="w-full px-3 py-2 text-left text-[13px] font-medium text-light-error hover:bg-light-error-container/50 flex items-center gap-2 cursor-pointer"
          >
            <span
              className="material-symbols-outlined text-[16px]"
              aria-hidden="true"
            >
              delete
            </span>
            <span>Delete</span>
          </button>
        </div>
      )}
    </>
  );
}

export function AvailableInventoryPage() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [stockStatus, setStockStatus] = useState<StockStatusFilter>('ALL');
  const [categoryId, setCategoryId] = useState('');
  const [productStatus, setProductStatus] = useState<ProductStatus>('ACTIVE');
  const [page, setPage] = useState(1);

  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [productModalState, setProductModalState] = useState<{
    open: boolean;
    product: Product | null;
  }>({ open: false, product: null });
  const [restockTarget, setRestockTarget] = useState<Product | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [movementsTarget, setMovementsTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const categoriesQuery = useCategories();
  const productsQuery = useProducts({
    search: debouncedSearch || undefined,
    categoryId: categoryId || undefined,
    stockStatus,
    status: productStatus,
    page,
    limit: 10,
  });
  const updateProductMutation = useUpdateProduct();
  const deleteProductMutation = useDeleteProduct();

  const categories = categoriesQuery.data ?? [];
  const summary = productsQuery.data?.summary ?? {
    totalProducts: 0,
    totalStockUnits: 0,
    totalInventoryValue: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  };
  const items = productsQuery.data?.items ?? [];
  const pagination = productsQuery.data?.pagination ?? {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  };

  const errorMessage =
    actionError ||
    (productsQuery.error instanceof ApiClientError
      ? productsQuery.error.message
      : productsQuery.error
        ? 'Failed to load inventory.'
        : null);

  const handleToggleArchive = async (product: Product) => {
    setActionError(null);
    const nextStatus: ProductStatus =
      product.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE';
    try {
      await updateProductMutation.mutateAsync({
        id: product.id,
        payload: { status: nextStatus },
      });
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to update product status.'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setActionError(null);
    try {
      await deleteProductMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteTarget(null);
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to delete product.'
      );
    }
  };

  const handleOpenAddProduct = () => {
    if (categories.length === 0) {
      setCategoriesModalOpen(true);
      return;
    }
    setProductModalState({ open: true, product: null });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-light-error/30 bg-light-error-container px-4 py-3 text-[13px] text-light-on-error-container"
        >
          {errorMessage}
        </div>
      )}

      {/* Inventory Summary Strip (5 Metrics from Stitch) */}
      <section
        aria-label="Inventory Summary"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-stretch"
      >
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex flex-col justify-between gap-1 h-full">
          <h2 className="text-[12px] font-semibold text-light-on-surface-variant">
            Total Products
          </h2>
          <p className="font-headline font-bold text-[24px] leading-8 text-light-on-surface tabular-nums">
            {formatNumber(summary.totalProducts)}
          </p>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex flex-col justify-between gap-1 h-full">
          <h2 className="text-[12px] font-semibold text-light-on-surface-variant">
            Available Stock
          </h2>
          <p className="font-headline font-bold text-[24px] leading-8 text-light-on-surface tabular-nums">
            {formatNumber(summary.totalStockUnits)}
          </p>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex flex-col justify-between gap-1 h-full">
          <h2 className="text-[12px] font-semibold text-light-on-surface-variant">
            Inventory Value
          </h2>
          <p className="font-headline font-bold text-[24px] leading-8 text-light-primary tabular-nums">
            {formatCurrency(summary.totalInventoryValue)}
          </p>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex flex-col justify-between gap-1 h-full">
          <h2 className="text-[12px] font-semibold text-light-on-surface-variant">
            Low-Stock Products
          </h2>
          <p className="font-headline font-bold text-[24px] leading-8 text-warning tabular-nums">
            {formatNumber(summary.lowStockCount)}
          </p>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-md flex flex-col justify-between gap-1 h-full">
          <h2 className="text-[12px] font-semibold text-light-on-surface-variant">
            Out-of-Stock
          </h2>
          <p className="font-headline font-bold text-[24px] leading-8 text-light-error tabular-nums">
            {formatNumber(summary.outOfStockCount)}
          </p>
        </article>
      </section>

      {/* Product Table Card */}
      <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
        {/* Action & Filter Toolbar */}
        <div className="p-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm flex-1 min-w-[260px]">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by product name, brand, or SKU..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <select
              aria-label="Filter by stock status"
              value={stockStatus}
              onChange={(e) => {
                setStockStatus(e.target.value as StockStatusFilter);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="ALL">All Stock Status</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by product status"
              value={productStatus}
              onChange={(e) => {
                setProductStatus(e.target.value as ProductStatus);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="ACTIVE">Active</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setCategoriesModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-surface-container-lowest text-light-on-surface text-[14px] font-semibold border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                category
              </span>
              <span>Categories</span>
            </button>

            <button
              type="button"
              onClick={handleOpenAddProduct}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                add
              </span>
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Product & Brand
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  SKU
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Category
                </th>
                <th className="px-gutter-md py-3 text-right text-[12px] font-semibold text-light-on-surface-variant">
                  Available Qty
                </th>
                <th className="px-gutter-md py-3 text-right text-[12px] font-semibold text-light-on-surface-variant">
                  Purchase
                </th>
                <th className="px-gutter-md py-3 text-right text-[12px] font-semibold text-light-on-surface-variant">
                  Selling
                </th>
                <th className="px-gutter-md py-3 text-[12px] font-semibold text-light-on-surface-variant">
                  Status
                </th>
                <th className="px-gutter-md py-3 text-right text-[12px] font-semibold text-light-on-surface-variant">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {productsQuery.isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-gutter-md py-10 text-center text-[14px] text-light-on-surface-variant"
                  >
                    Loading inventory...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-gutter-md py-10 text-center text-[14px] text-light-on-surface-variant"
                  >
                    {categories.length === 0
                      ? 'Start by creating a category, then add your first product.'
                      : 'No products match the current filters.'}
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const needsRestock = item.stockStatus !== 'IN_STOCK';
                  const qtyColorClass =
                    item.stockStatus === 'OUT_OF_STOCK'
                      ? 'text-light-error font-semibold'
                      : item.stockStatus === 'LOW_STOCK'
                        ? 'text-warning font-semibold'
                        : 'text-light-on-surface';

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-md py-3">
                        <div className="flex flex-col">
                          <span className="text-[14px] font-semibold text-light-on-surface">
                            {item.name}
                          </span>
                          <span className="text-[13px] text-light-on-surface-variant">
                            {item.brand || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-gutter-md py-3 font-mono text-[12px] text-light-on-surface-variant whitespace-nowrap">
                        {item.sku}
                      </td>
                      <td className="px-gutter-md py-3 text-[14px] text-light-on-surface-variant">
                        {item.categoryName}
                      </td>
                      <td
                        className={`px-gutter-md py-3 text-[14px] text-right tabular-nums whitespace-nowrap ${qtyColorClass}`}
                      >
                        {formatNumber(item.quantity)} {item.unit}
                      </td>
                      <td className="px-gutter-md py-3 text-[14px] text-right tabular-nums text-light-on-surface-variant whitespace-nowrap">
                        {formatCurrency(item.purchasePrice)}
                      </td>
                      <td className="px-gutter-md py-3 text-[14px] text-right tabular-nums text-light-on-surface whitespace-nowrap">
                        {formatCurrency(item.sellingPrice)}
                      </td>
                      <td className="px-gutter-md py-3">
                        <StockStatusBadge status={item.stockStatus} />
                      </td>
                      <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-gutter-xs">
                          {item.status === 'ACTIVE' && (
                            <>
                              <button
                                type="button"
                                onClick={() => setRestockTarget(item)}
                                className={`px-2.5 py-1 rounded-lg text-[12px] font-semibold transition-colors duration-state-change cursor-pointer ${
                                  needsRestock
                                    ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                                    : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                                }`}
                              >
                                Restock
                              </button>
                              <button
                                type="button"
                                onClick={() => setAdjustTarget(item)}
                                className="px-2.5 py-1 rounded-lg border border-light-outline-variant text-light-on-surface-variant text-[12px] font-semibold hover:bg-light-surface-container-low cursor-pointer"
                              >
                                Adjust
                              </button>
                            </>
                          )}
                          <ProductActionsMenu
                            product={item}
                            onEdit={(product) =>
                              setProductModalState({ open: true, product })
                            }
                            onHistory={(product) => setMovementsTarget(product)}
                            onToggleArchive={(product) =>
                              void handleToggleArchive(product)
                            }
                            onDelete={(product) => setDeleteTarget(product)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-gutter-md py-3 border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-4 text-[13px] text-light-on-surface-variant">
          <span className="tabular-nums">
            Showing page {pagination.page} of {pagination.totalPages} (
            {pagination.total} products)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-semibold disabled:opacity-50 hover:bg-light-surface-container cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-semibold disabled:opacity-50 hover:bg-light-surface-container cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {categoriesModalOpen && (
        <CategoriesModal onClose={() => setCategoriesModalOpen(false)} />
      )}

      {productModalState.open && (
        <ProductFormModal
          categories={categories}
          product={productModalState.product}
          onClose={() => setProductModalState({ open: false, product: null })}
        />
      )}

      {restockTarget && (
        <RestockModal
          product={restockTarget}
          onClose={() => setRestockTarget(null)}
        />
      )}

      {adjustTarget && (
        <AdjustStockModal
          product={adjustTarget}
          onClose={() => setAdjustTarget(null)}
        />
      )}

      {movementsTarget && (
        <StockMovementsModal
          product={movementsTarget}
          onClose={() => setMovementsTarget(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product?"
        description={
          <>
            Are you sure you want to permanently delete{' '}
            <span className="font-semibold text-light-on-surface">
              {deleteTarget?.name}
            </span>{' '}
            (<span className="font-mono">{deleteTarget?.sku}</span>)? This will
            remove its stock history and cannot be undone.
          </>
        }
        confirmLabel="Yes, Delete"
        cancelLabel="No, Keep"
        variant="danger"
        icon="delete"
        isLoading={deleteProductMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
