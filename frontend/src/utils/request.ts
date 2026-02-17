import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { message } from 'antd'
import { useAppDispatch } from '../hooks/store'
import { clearAuth } from '../store/authSlice'

const baseURL = '/api'

export const axiosInstance = axios.create({
  baseURL,
  timeout: 30000,
})

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

let isRefreshing = false
let subscribers: ((token: string) => void)[] = []

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  subscribers.push(cb)
}

const onTokenRefreshed = (token: string) => {
  subscribers.forEach((cb) => cb(token))
  subscribers = []
}

axiosInstance.interceptors.response.use(
  (response) => {
    return response
  },
  async (error: AxiosError<{ code: number; message: string }>) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((token: string) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            resolve(axiosInstance(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) {
        const dispatch = useAppDispatch()
        dispatch(clearAuth())
        window.location.href = '/login'
        return Promise.reject(error)
      }

      try {
        const response = await axios.post(`${baseURL}/auth/refresh`, {}, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        })
        const { accessToken } = response.data.data
        localStorage.setItem('accessToken', accessToken)
        isRefreshing = false
        onTokenRefreshed(accessToken)
        
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
        }
        return axiosInstance(originalRequest)
      } catch (refreshError) {
        isRefreshing = false
        const dispatch = useAppDispatch()
        dispatch(clearAuth())
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    const errorMessage = error.response?.data?.message || error.message || '请求失败'
    if (error.response?.status !== 401) {
      message.error(errorMessage)
    }

    return Promise.reject(error)
  }
)

export default axiosInstance
