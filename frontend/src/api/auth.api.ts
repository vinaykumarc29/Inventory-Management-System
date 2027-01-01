import type {
  AuthSessionData,
  LoginPayload,
  RegisterPayload,
} from '../types/auth.types';
import { apiRequest } from './client';

export const authApi = {
  login: async (payload: LoginPayload) => {
    const res = await apiRequest<AuthSessionData>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  register: async (payload: RegisterPayload) => {
    const res = await apiRequest<AuthSessionData>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  logout: async () => {
    await apiRequest<null>('/auth/logout', {
      method: 'POST',
    });
  },

  getMe: async () => {
    const res = await apiRequest<AuthSessionData>('/auth/me', {
      method: 'GET',
    });
    return res.data;
  },
};
