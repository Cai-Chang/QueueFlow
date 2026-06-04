import apiClient from './client'
import type { UserInfo } from '@/types/models'

export const userApi = {
  me() {
    return apiClient.get<unknown, UserInfo>('/users/me')
  },
}
