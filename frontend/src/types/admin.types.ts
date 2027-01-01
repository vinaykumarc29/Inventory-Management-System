import type { OrganizationStatus } from './auth.types';

export interface DashboardStats {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
  suspended: number;
}

export interface RetailerOwner {
  id: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
}

export interface RetailerListItem {
  id: string;
  name: string;
  businessType: string | null;
  email: string;
  phone: string | null;
  city: string | null;
  state: string | null;
  status: OrganizationStatus;
  rejectionReason: string | null;
  approvedAt: string | null;
  createdAt: string;
  owner: RetailerOwner | null;
}

export interface RetailerDetail extends RetailerListItem {
  address: string | null;
  postalCode: string | null;
  logoUrl: string | null;
  updatedAt: string;
  approvedBy: {
    id: string;
    fullName: string | null;
  } | null;
}

export interface AdminDashboardData {
  stats: DashboardStats;
  recentRegistrations: RetailerListItem[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedRetailersData {
  items: RetailerListItem[];
  pagination: PaginationMeta;
}

export interface ListRetailersParams {
  status?: OrganizationStatus;
  search?: string;
  page?: number;
  limit?: number;
}
