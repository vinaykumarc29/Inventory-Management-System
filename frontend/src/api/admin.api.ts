import type {
  AdminDashboardData,
  ListRetailersParams,
  PaginatedRetailersData,
  RetailerDetail,
} from '../types/admin.types';
import type { ApiSuccessResponse } from '../types/auth.types';
import { apiClient } from './client';

export const adminApi = {
  getDashboard: async () => {
    const { data } = await apiClient.get<
      ApiSuccessResponse<AdminDashboardData>
    >('/admin/dashboard');
    return data.data;
  },

  listOrganizations: async (params: ListRetailersParams = {}) => {
    const { data } = await apiClient.get<
      ApiSuccessResponse<PaginatedRetailersData>
    >('/admin/organizations', {
      params: {
        status: params.status || undefined,
        search: params.search?.trim() || undefined,
        page: params.page,
        limit: params.limit,
      },
    });
    return data.data;
  },

  getOrganizationById: async (id: string) => {
    const { data } = await apiClient.get<ApiSuccessResponse<RetailerDetail>>(
      `/admin/organizations/${id}`
    );
    return data.data;
  },

  approveOrganization: async (id: string) => {
    const { data } = await apiClient.patch<ApiSuccessResponse<RetailerDetail>>(
      `/admin/organizations/${id}/approve`
    );
    return data.data;
  },

  rejectOrganization: async (id: string, rejectionReason: string) => {
    const { data } = await apiClient.patch<ApiSuccessResponse<RetailerDetail>>(
      `/admin/organizations/${id}/reject`,
      { rejectionReason }
    );
    return data.data;
  },

  suspendOrganization: async (id: string) => {
    const { data } = await apiClient.patch<ApiSuccessResponse<RetailerDetail>>(
      `/admin/organizations/${id}/suspend`
    );
    return data.data;
  },

  reactivateOrganization: async (id: string) => {
    const { data } = await apiClient.patch<ApiSuccessResponse<RetailerDetail>>(
      `/admin/organizations/${id}/reactivate`
    );
    return data.data;
  },
};
