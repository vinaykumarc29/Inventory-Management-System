import type {
  ApiSuccessResponse,
  AuthSessionData,
  LoginPayload,
  RegisterPayload,
} from '../types/auth.types';
import { apiClient } from './client';

export const authApi = {
  login: async (payload: LoginPayload) => {
    const { data } = await apiClient.post<ApiSuccessResponse<AuthSessionData>>(
      '/auth/login',
      payload
    );
    return data.data;
  },

  register: async (payload: RegisterPayload) => {
    const { data } = await apiClient.post<ApiSuccessResponse<AuthSessionData>>(
      '/auth/register',
      payload
    );
    return data.data;
  },

  logout: async () => {
    await apiClient.post<ApiSuccessResponse<null>>('/auth/logout');
  },

  getMe: async () => {
    const { data } = await apiClient.get<ApiSuccessResponse<AuthSessionData>>(
      '/auth/me'
    );
    return data.data;
  },
};
