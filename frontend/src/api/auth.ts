import axiosInstance from '@/utils/request'

export interface LoginParams {
  username: string
  password: string
}

export interface RegisterParams {
  username: string
  password: string
  nickname?: string
  email?: string
  phone?: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  userId: number
  username: string
}

export const authApi = {
  login: (data: LoginParams) => 
    axiosInstance.post<{ code: number; data: AuthTokens }>('/auth/login', data),
  
  register: (data: RegisterParams) => 
    axiosInstance.post<{ code: number; data: AuthTokens }>('/auth/register', data),
  
  refresh: () => 
    axiosInstance.post<{ code: number; data: AuthTokens }>('/auth/refresh'),
  
  logout: () => 
    axiosInstance.post<{ code: number }>('/auth/logout'),
}
