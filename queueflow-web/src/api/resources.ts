import apiClient from './client'
import type { ResourceVO } from '@/types/models'

export const resourceApi = {
  list(params?: { type?: string; keyword?: string }) {
    return apiClient.get<unknown, ResourceVO[]>('/resources', { params })
  },
  detail(id: string) {
    return apiClient.get<unknown, ResourceVO>(`/resources/${id}`)
  },
}
