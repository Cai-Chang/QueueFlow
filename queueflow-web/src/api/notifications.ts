import apiClient from './client'
import type { NotificationVO } from '@/types/models'

export const notificationApi = {
  myNotifications(params?: { status?: string }) {
    return apiClient.get<unknown, NotificationVO[]>('/users/me/notifications', { params })
  },
}
