import apiClient from './client'
import type { CreateResourceRequest, UpdateResourceRequest, CreateScheduleRequest } from '@/types/api'
import type { ResourceVO } from '@/types/models'

export const adminApi = {
  // 资源管理
  createResource(data: CreateResourceRequest) {
    return apiClient.post<unknown, ResourceVO>('/admin/resources', data)
  },
  updateResource(id: string, data: UpdateResourceRequest) {
    return apiClient.put<unknown, ResourceVO>(`/admin/resources/${id}`, data)
  },
  disableResource(id: string) {
    return apiClient.patch(`/admin/resources/${id}/disable`)
  },

  // 排期管理
  createSchedule(data: CreateScheduleRequest) {
    return apiClient.post('/admin/schedules', data)
  },
  closeSchedule(id: string) {
    return apiClient.patch(`/admin/schedules/${id}/close`)
  },
}
