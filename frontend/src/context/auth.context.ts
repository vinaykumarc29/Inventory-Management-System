import { createContext } from 'react';
import type {
  AuthOrganization,
  AuthSessionData,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../types/auth.types';

export interface AuthContextValue {
  user: AuthUser | null;
  organization: AuthOrganization | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthSessionData>;
  register: (payload: RegisterPayload) => Promise<AuthSessionData>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const getDefaultRouteForUser = (
  user: AuthUser,
  organization: AuthOrganization | null
): string => {
  if (user.platformRole === 'ADMIN') {
    return '/admin';
  }
  if (organization?.status === 'APPROVED') {
    return '/retailer';
  }
  return '/registration-status';
};
