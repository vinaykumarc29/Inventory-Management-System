import type { ApiSuccessResponse } from '../types/auth.types';
import type {
  AdjustStockPayload,
  Category,
  CreateCategoryPayload,
  CreateProductPayload,
  ListProductsParams,
  PaginatedMovementsData,
  PaginatedProductsData,
  Product,
  RestockPayload,
  UpdateProductPayload,
} from '../types/inventory.types';
import { apiClient } from './client';

export const inventoryApi = {
  // Categories
  listCategories: async () => {
    const { data } =
      await apiClient.get<ApiSuccessResponse<Category[]>>('/categories');
    return data.data;
  },

  createCategory: async (payload: CreateCategoryPayload) => {
    const { data } = await apiClient.post<ApiSuccessResponse<Category>>(
      '/categories',
      payload
    );
    return data.data;
  },

  deleteCategory: async (id: string) => {
    await apiClient.delete<ApiSuccessResponse<null>>(`/categories/${id}`);
  },

  // Products
  listProducts: async (params: ListProductsParams = {}) => {
    const { data } = await apiClient.get<
      ApiSuccessResponse<PaginatedProductsData>
    >('/products', {
      params: {
        search: params.search?.trim() || undefined,
        categoryId: params.categoryId || undefined,
        stockStatus: params.stockStatus || 'ALL',
        status: params.status || 'ACTIVE',
        page: params.page ?? 1,
        limit: params.limit ?? 10,
      },
    });
    return data.data;
  },

  createProduct: async (payload: CreateProductPayload) => {
    const { data } = await apiClient.post<ApiSuccessResponse<Product>>(
      '/products',
      payload
    );
    return data.data;
  },

  updateProduct: async (id: string, payload: UpdateProductPayload) => {
    const { data } = await apiClient.patch<ApiSuccessResponse<Product>>(
      `/products/${id}`,
      payload
    );
    return data.data;
  },

  deleteProduct: async (id: string) => {
    await apiClient.delete<ApiSuccessResponse<null>>(`/products/${id}`);
  },

  restockProduct: async (id: string, payload: RestockPayload) => {
    const { data } = await apiClient.post<ApiSuccessResponse<Product>>(
      `/products/${id}/restock`,
      payload
    );
    return data.data;
  },

  adjustStock: async (id: string, payload: AdjustStockPayload) => {
    const { data } = await apiClient.post<ApiSuccessResponse<Product>>(
      `/products/${id}/adjustments`,
      payload
    );
    return data.data;
  },

  listProductMovements: async (id: string, page = 1, limit = 15) => {
    const { data } = await apiClient.get<
      ApiSuccessResponse<PaginatedMovementsData>
    >(`/products/${id}/movements`, {
      params: { page, limit },
    });
    return data.data;
  },
};
