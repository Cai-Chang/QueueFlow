import apiClient from './client'
import type { WaitlistVO } from '@/types/models'
import type { JoinWaitlistRequest } from '@/types/api'

export const waitlistApi = {
  join(data: JoinWaitlistRequest) {
    return apiClient.post<unknown, WaitlistVO>('/waitlists', data)
  },
  cancel(id: string) {
    return apiClient.post(`/waitlists/${id}/cancel`)
  },
  myWaitlists(params?: { status?: string }) {
    return apiClient.get<unknown, WaitlistVO[]>('/users/me/waitlists', { params })
  },
}
