import axios, { AxiosError } from 'axios'
import { toast } from 'sonner'
import type { ApiResult } from '@/types/api'

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// 请求拦截器 - 附加 JWT token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('queueflow-token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export class ApiError extends Error {
  code: number
  constructor(code: number, message: string) {
    super(message)
    this.code = code
    this.name = 'ApiError'
  }
}

// 响应拦截器 - 解包 {code, message, data}
apiClient.interceptors.response.use(
  (response) => {
    const result = response.data as ApiResult
    if (result.code === 200) {
      return result.data as unknown as typeof response
    }
    // 业务错误
    if (result.code === 40100) {
      localStorage.removeItem('queueflow-token')
      localStorage.removeItem('queueflow-user')
      window.location.href = '/login'
      throw new ApiError(result.code, result.message || '认证失败')
    }
    if (result.code === 40300) {
      window.location.href = '/403'
      throw new ApiError(result.code, result.message || '无权限')
    }
    throw new ApiError(result.code, result.message || '请求失败')
  },
  (error: AxiosError<ApiResult>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('queueflow-token')
      localStorage.removeItem('queueflow-user')
      window.location.href = '/login'
      toast.error('登录已过期，请重新登录')
    } else if (error.response?.status === 403) {
      window.location.href = '/403'
    } else if (error.response?.status === 429) {
      toast.error('请求过于频繁，请稍后再试')
    } else if (error.response?.data?.message) {
      toast.error(error.response.data.message)
    } else if (!error.response) {
      toast.error('网络连接失败，请检查网络')
    }
    throw error
  },
)

export default apiClient
