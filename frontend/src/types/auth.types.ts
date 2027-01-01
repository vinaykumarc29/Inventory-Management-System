export type PlatformRole = 'ADMIN' | 'USER';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
export type OrganizationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type MemberRole = 'OWNER' | 'MANAGER' | 'EMPLOYEE';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  platformRole: PlatformRole;
  status: UserStatus;
  createdAt: string;
}

export interface AuthOrganization {
  id: string;
  name: string;
  email: string;
  status: OrganizationStatus;
  rejectionReason: string | null;
  role: MemberRole;
}

export interface AuthSessionData {
  user: AuthUser;
  organization: AuthOrganization | null;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  businessName: string;
  businessType?: string;
  businessEmail?: string;
  businessPhone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  termsAccepted: true;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}
