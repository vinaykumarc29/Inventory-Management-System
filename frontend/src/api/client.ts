import type {
  ApiErrorDetail,
  ApiErrorResponse,
  ApiSuccessResponse,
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

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiSuccessResponse<T>> {
  const { headers, ...rest } = options;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Content-Type') && rest.body) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...rest,
      credentials: 'include',
      headers: requestHeaders,
    });
  } catch {
    throw new ApiClientError(
      0,
      'NETWORK_ERROR',
      'Unable to reach the server. Please check that the backend is running.'
    );
  }

  const json = (await response.json().catch(() => null)) as
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | null;

  if (!response.ok || !json || !json.success) {
    const err = json && !json.success ? json.error : null;
    throw new ApiClientError(
      response.status,
      err?.code || 'REQUEST_FAILED',
      err?.message || 'Request failed. Please try again.',
      err?.details
    );
  }

  return json;
}
