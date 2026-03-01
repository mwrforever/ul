import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import type { IApiResponse, IUserToken } from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';

const normalizeBaseUrl = (rawBaseUrl: string): string => {
  if (!rawBaseUrl) {
    return '/';
  }
  const withoutTrailingSlash = rawBaseUrl.replace(/\/+$/, '');
  if (withoutTrailingSlash.endsWith('/api')) {
    const trimmed = withoutTrailingSlash.slice(0, -4);
    return trimmed || '/';
  }
  return withoutTrailingSlash || '/';
};

const isLoopbackUrl = (url: string): boolean => /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url.trim());

const shouldForceProxyInDev = (): boolean => {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return false;
  }
  const pageHost = window.location.hostname;
  const pageOnLoopback = pageHost === 'localhost' || pageHost === '127.0.0.1';
  if (pageOnLoopback) {
    return false;
  }
  return !API_BASE_URL || isLoopbackUrl(API_BASE_URL);
};

const RESOLVED_API_BASE_URL = shouldForceProxyInDev() ? '/' : normalizeBaseUrl(API_BASE_URL || '/');

const apiClient = axios.create({
  baseURL: RESOLVED_API_BASE_URL,
  timeout: 10000,
});

export class ApiError extends Error {
  code: number;
  status?: number;

  constructor(message: string, code = -1, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

const unwrapResponse = <T>(payload: IApiResponse<T>): T => {
  if (payload.code !== 0 && payload.code !== 200) {
    throw new ApiError(payload.message || '请求失败', payload.code);
  }
  return payload.data;
};

const redirectToLogin = () => {
  localStorage.clear();
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status as number | undefined;
    const refreshToken = localStorage.getItem('refreshToken');
    const requestUrl = String(originalRequest?.url ?? '');
    const isRefreshRequest = requestUrl.includes('/api/auth/refresh');

    if (status === 401 && originalRequest && !originalRequest._retry && refreshToken && !isRefreshRequest) {
      originalRequest._retry = true;
      try {
        const refreshResponse = await apiClient.post<IApiResponse<IUserToken>>('/api/auth/refresh', { refreshToken });
        const tokenData = unwrapResponse(refreshResponse.data);
        localStorage.setItem('accessToken', tokenData.accessToken);
        localStorage.setItem('refreshToken', tokenData.refreshToken);
        localStorage.setItem('userId', String(tokenData.userId));
        localStorage.setItem('roles', JSON.stringify(tokenData.roles ?? []));
        localStorage.setItem('permissions', JSON.stringify(tokenData.permissions ?? []));
        return apiClient({
          ...originalRequest,
          headers: {
            ...(originalRequest.headers ?? {}),
            Authorization: `Bearer ${tokenData.accessToken}`,
          },
        });
      } catch {
        redirectToLogin();
      }
    }

    if (status === 401) {
      redirectToLogin();
    }

    return Promise.reject(error);
  },
);

export const parseApiError = (error: unknown, fallback = '请求失败，请稍后重试。'): string => {
  if (error instanceof ApiError) {
    return error.message || fallback;
  }

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      const target = RESOLVED_API_BASE_URL === '/' ? '/api (via vite proxy)' : RESOLVED_API_BASE_URL;
      return `无法连接后端服务（${target}）。请检查服务地址、网络或跨域配置。`;
    }
    const payload = error.response?.data as Partial<IApiResponse<unknown>> | undefined;
    if (typeof payload?.message === 'string' && payload.message.trim().length > 0) {
      return payload.message;
    }
    return fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

export const apiGet = async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.get<IApiResponse<T>>(url, config);
  return unwrapResponse(response.data);
};

export const apiPost = async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.post<IApiResponse<T>>(url, data, config);
  return unwrapResponse(response.data);
};

export const apiPut = async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.put<IApiResponse<T>>(url, data, config);
  return unwrapResponse(response.data);
};

export const apiPostForm = async <T>(url: string, data: FormData, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.post<IApiResponse<T>>(url, data, {
    ...config,
    headers: {
      ...(config?.headers ?? {}),
      'Content-Type': 'multipart/form-data',
    },
  });
  return unwrapResponse(response.data);
};
