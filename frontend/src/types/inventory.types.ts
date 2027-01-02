import type { PaginationMeta } from './admin.types';

export type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
export type ProductStatus = 'ACTIVE' | 'ARCHIVED';
export type StockStatusFilter = 'ALL' | StockStatus;
export type AdjustmentMovementType =
  | 'ADJUSTMENT_IN'
  | 'ADJUSTMENT_OUT'
  | 'DAMAGED'
  | 'EXPIRED';

export interface Category {
  id: string;
  name: string;
  description: string | null;
  productCount: number;
  totalProductCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  brand: string | null;
  sku: string;
  description: string | null;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
  stockStatus: StockStatus;
  imageUrl: string | null;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InventorySummary {
  totalProducts: number;
  totalStockUnits: number;
  totalInventoryValue: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export interface PaginatedProductsData {
  summary: InventorySummary;
  items: Product[];
  pagination: PaginationMeta;
}

export interface StockMovement {
  id: string;
  productId: string;
  movementType: string;
  quantityChange: number;
  previousQuantity: number;
  newQuantity: number;
  unitCost: number | null;
  reason: string | null;
  occurredAt: string;
  createdAt: string;
  performedBy: {
    id: string;
    fullName: string;
  };
}

export interface PaginatedMovementsData {
  items: StockMovement[];
  pagination: PaginationMeta;
}

export interface ListProductsParams {
  search?: string;
  categoryId?: string;
  stockStatus?: StockStatusFilter;
  status?: ProductStatus;
  page?: number;
  limit?: number;
}

export interface CreateCategoryPayload {
  name: string;
  description?: string;
}

export interface CreateProductPayload {
  categoryId: string;
  name: string;
  brand?: string;
  sku?: string;
  description?: string;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  unit: string;
  lowStockThreshold: number;
}

export interface UpdateProductPayload {
  categoryId?: string;
  name?: string;
  brand?: string | null;
  sku?: string;
  description?: string | null;
  purchasePrice?: number;
  sellingPrice?: number;
  unit?: string;
  lowStockThreshold?: number;
  status?: ProductStatus;
}

export interface RestockPayload {
  quantity: number;
  purchasePrice?: number;
  reason?: string;
}

export interface AdjustStockPayload {
  movementType: AdjustmentMovementType;
  quantity: number;
  reason: string;
}
