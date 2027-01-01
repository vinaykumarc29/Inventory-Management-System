import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { adminApi } from '../api/admin.api';
import type { ListRetailersParams } from '../types/admin.types';

export const adminKeys = {
  all: ['admin'] as const,
  dashboard: () => [...adminKeys.all, 'dashboard'] as const,
  organizations: (params: ListRetailersParams = {}) =>
    [...adminKeys.all, 'organizations', params] as const,
  organizationDetail: (id: string | null) =>
    [...adminKeys.all, 'organization', id] as const,
};

export function useAdminDashboard() {
  return useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: () => adminApi.getDashboard(),
  });
}

export function useAdminOrganizations(params: ListRetailersParams = {}) {
  return useQuery({
    queryKey: adminKeys.organizations(params),
    queryFn: () => adminApi.listOrganizations(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminOrganizationDetail(id: string | null) {
  return useQuery({
    queryKey: adminKeys.organizationDetail(id),
    queryFn: () => adminApi.getOrganizationById(id!),
    enabled: Boolean(id),
  });
}

export function useApproveRetailer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.approveOrganization(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

export function useRejectRetailer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      adminApi.rejectOrganization(id, reason),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

export function useSuspendRetailer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.suspendOrganization(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

export function useReactivateRetailer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.reactivateOrganization(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}
