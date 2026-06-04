import apiClient from './client'
import type { ScheduleVO } from '@/types/models'

export const scheduleApi = {
  listByResourceAndDate(resourceId: string, date: string) {
    return apiClient.get<unknown, ScheduleVO[]>(`/resources/${resourceId}/schedules`, {
      params: { date },
    })
  },
}
