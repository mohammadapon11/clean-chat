import { API_URL } from '@/lib/config';
import { STORAGE_KEYS } from '@/lib/constants';
import { storage } from '@/lib/storage';
import { ApiErrorDetail, ApiErrorResponse } from '@/types/api.types';

export class ApiError extends Error {
  public status: number;
  public code?: string;
  public details?: ApiErrorDetail[];

  constructor(message: string, status: number, code?: string, details?: ApiErrorDetail[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  signal?: AbortSignal;
}

let onUnauthorizedCallback: (() => void) | null = null;

export function setOnUnauthorizedCallback(callback: (() => void) | null) {
  onUnauthorizedCallback = callback;
}

async function request<T>(endpoint: string, method: HttpMethod, options: RequestOptions = {}): Promise<T> {
  const { headers = {}, params, body, signal } = options;

  // API_URL is already normalized (no trailing slash) by lib/config.ts
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = `${API_URL}${cleanEndpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const token = storage.get(STORAGE_KEYS.AUTH_TOKEN);

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError(
      'Network connection failed. Please check your internet connection.',
      0,
      'NETWORK_ERROR'
    );
  }

  if (!response.ok) {
    if (response.status === 401) {
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }

    let errorData: ApiErrorResponse | null = null;
    try {
      errorData = (await response.json()) as ApiErrorResponse;
    } catch {
      // Non-JSON response
    }

    const message =
      errorData?.error?.message ||
      errorData?.message ||
      response.statusText ||
      `Request failed with status ${response.status}`;

    throw new ApiError(
      message,
      response.status,
      errorData?.error?.code,
      errorData?.error?.details
    );
  }

  if (response.status === 204) {
    return {} as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

export const apiClient = {
  get<T>(endpoint: string, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(endpoint, 'GET', options);
  },

  post<T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(endpoint, 'POST', { ...options, body });
  },

  patch<T>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(endpoint, 'PATCH', { ...options, body });
  },

  delete<T>(endpoint: string, options?: Omit<RequestOptions, 'body'>): Promise<T> {
    return request<T>(endpoint, 'DELETE', options);
  },
};
