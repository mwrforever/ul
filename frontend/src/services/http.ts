import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import type { IApiResponse } from '../types/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 10000,
});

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
        const refreshResponse = await axios.post<IApiResponse<{
          accessToken: string;
          refreshToken: string;
          userId: number;
          roles: string[];
          permissions: string[];
        }>>(
          'http://localhost:8080/api/auth/refresh',
          { refreshToken },
        );
        const tokenData = refreshResponse.data.data;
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
  return response.data.data;
};

export const apiPost = async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.post<IApiResponse<T>>(url, data, config);
  return response.data.data;
};

export const apiPut = async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.put<IApiResponse<T>>(url, data, config);
  return response.data.data;
};

export const apiPostForm = async <T>(url: string, data: FormData, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.post<IApiResponse<T>>(url, data, {
    ...config,
    headers: {
      ...(config?.headers ?? {}),
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.data;
};

export default apiClient;
