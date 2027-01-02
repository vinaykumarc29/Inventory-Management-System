import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { inventoryApi } from '../api/inventory.api';
import type {
  AdjustStockPayload,
  CreateCategoryPayload,
  CreateProductPayload,
  ListProductsParams,
  RestockPayload,
  UpdateProductPayload,
} from '../types/inventory.types';

export const inventoryKeys = {
  all: ['inventory'] as const,
  categories: () => [...inventoryKeys.all, 'categories'] as const,
  products: (params: ListProductsParams = {}) =>
    [...inventoryKeys.all, 'products', params] as const,
  movements: (productId: string | null, page: number) =>
    [...inventoryKeys.all, 'movements', productId, page] as const,
};

export function useCategories() {
  return useQuery({
    queryKey: inventoryKeys.categories(),
    queryFn: () => inventoryApi.listCategories(),
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCategoryPayload) =>
      inventoryApi.createCategory(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => inventoryApi.deleteCategory(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
  });
}

export function useProducts(params: ListProductsParams = {}) {
  return useQuery({
    queryKey: inventoryKeys.products(params),
    queryFn: () => inventoryApi.listProducts(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProductPayload) =>
      inventoryApi.createProduct(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateProductPayload;
    }) => inventoryApi.updateProduct(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => inventoryApi.deleteProduct(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
  });
}

export function useRestockProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RestockPayload }) =>
      inventoryApi.restockProduct(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AdjustStockPayload;
    }) => inventoryApi.adjustStock(id, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
  });
}

export function useProductMovements(productId: string | null, page = 1) {
  return useQuery({
    queryKey: inventoryKeys.movements(productId, page),
    queryFn: () => inventoryApi.listProductMovements(productId!, page, 15),
    enabled: Boolean(productId),
    placeholderData: keepPreviousData,
  });
}
