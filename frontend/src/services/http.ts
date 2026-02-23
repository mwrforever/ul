import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import type { IApiResponse } from '../types/api';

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

const apiClient: AxiosInstance = axios.create({
  baseURL: RESOLVED_API_BASE_URL,
  timeout: 10000,
});

const unwrapResponse = <T>(payload: IApiResponse<T>): T => {
  if (payload.code !== 0 && payload.code !== 200) {
    throw new Error(payload.message || '请求失败');
  }
  return payload.data;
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
  async (error) => {
    const originalRequest = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status as number | undefined;
    const refreshToken = localStorage.getItem('refreshToken');
    const requestUrl = (originalRequest?.url ?? '') as string;
    const isRefreshRequest = requestUrl.includes('/api/auth/refresh');

    if (status === 401 && originalRequest && !originalRequest._retry && refreshToken && !isRefreshRequest) {
      originalRequest._retry = true;
      try {
        const refreshResponse = await apiClient.post<IApiResponse<{
          accessToken: string;
          refreshToken: string;
          userId: number;
          roles: string[];
          permissions: string[];
        }>>('/api/auth/refresh', { refreshToken });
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
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('roles');
        localStorage.removeItem('permissions');
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }

    if (status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userId');
      localStorage.removeItem('roles');
      localStorage.removeItem('permissions');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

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

export const apiDelete = async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.delete<IApiResponse<T>>(url, config);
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

export default apiClient;
