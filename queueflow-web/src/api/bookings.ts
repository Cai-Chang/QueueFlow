import apiClient from './client'
import type { BookingVO } from '@/types/models'
import type { CreateBookingRequest, CancelBookingRequest } from '@/types/api'

export const bookingApi = {
  create(data: CreateBookingRequest) {
    return apiClient.post<unknown, BookingVO>('/bookings', data)
  },
  cancel(id: string, data: CancelBookingRequest) {
    return apiClient.post(`/bookings/${id}/cancel`, data)
  },
  detail(id: string) {
    return apiClient.get<unknown, BookingVO>(`/bookings/${id}`)
  },
  myBookings(params?: { status?: string }) {
    return apiClient.get<unknown, BookingVO[]>('/users/me/bookings', { params })
  },
}
