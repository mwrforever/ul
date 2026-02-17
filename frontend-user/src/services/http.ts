import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import type { IApiResponse, IUserToken } from '../types';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080',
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
        const refreshResponse = await axios.post<IApiResponse<IUserToken>>('http://localhost:8080/api/auth/refresh', { refreshToken });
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
  const normalizeMessage = (message: string): string => {
    const key = message.trim().toLowerCase();
    const mapping: Record<string, string> = {
      'captcha send too frequent': '验证码发送过于频繁，请 60 秒后重试。',
      'captcha invalid': '验证码错误或已过期，请重新获取。',
      'email already exists': '该邮箱已注册，请直接登录或找回密码。',
      'username already exists': '用户名已存在，请更换用户名。',
      'captcha email send failed': '验证码邮件发送失败，请稍后重试。',
      'user not found': '未找到该邮箱对应的账号。',
    };
    return mapping[key] ?? message;
  };

  if (error instanceof ApiError) {
    return error.message ? normalizeMessage(error.message) : fallback;
  }

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return '无法连接后端服务（http://localhost:8080），请确认后端已启动并允许跨域。';
    }
    const payload = error.response?.data as Partial<IApiResponse<unknown>> | undefined;
    if (typeof payload?.message === 'string' && payload.message.trim().length > 0) {
      return normalizeMessage(payload.message);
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

