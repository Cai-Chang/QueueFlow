import apiClient from './client'
import type { LoginRequest, LoginResponse, RegisterRequest } from '@/types/api'

export const authApi = {
  login(data: LoginRequest) {
    return apiClient.post<unknown, LoginResponse>('/auth/login', data)
  },
  register(data: RegisterRequest) {
    return apiClient.post('/auth/register', data)
  },
}
