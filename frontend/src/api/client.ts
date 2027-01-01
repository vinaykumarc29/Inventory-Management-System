import axios, { AxiosError } from 'axios';
import type {
  ApiErrorDetail,
  ApiErrorResponse,
} from '../types/auth.types';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: ApiErrorDetail[];

  constructor(
    statusCode: number,
    code: string,
    message: string,
    details?: ApiErrorDetail[]
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiClientError(
          0,
          'NETWORK_ERROR',
          'Unable to reach the server. Please check that the backend is running.'
        )
      );
    }

    const apiErr = error.response.data?.error;
    return Promise.reject(
      new ApiClientError(
        error.response.status,
        apiErr?.code || 'REQUEST_FAILED',
        apiErr?.message || 'Request failed. Please try again.',
        apiErr?.details
      )
    );
  }
);
