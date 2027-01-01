import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '../api/auth.api';
import { queryClient } from '../lib/queryClient';
import type {
  AuthOrganization,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../types/auth.types';
import { AuthContext, type AuthContextValue } from './auth.context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [organization, setOrganization] = useState<AuthOrganization | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await authApi.getMe();
      setUser(data.user);
      setOrganization(data.organization);
    } catch {
      setUser(null);
      setOrganization(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    authApi
      .getMe()
      .then((data) => {
        if (!active) return;
        setUser(data.user);
        setOrganization(data.organization);
      })
      .catch(() => {
        if (!active) return;
        setUser(null);
        setOrganization(null);
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const data = await authApi.login(payload);
    setUser(data.user);
    setOrganization(data.organization);
    return data;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await authApi.register(payload);
    setUser(data.user);
    setOrganization(data.organization);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      queryClient.clear();
      setUser(null);
      setOrganization(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      organization,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refreshSession,
    }),
    [user, organization, isLoading, login, register, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
