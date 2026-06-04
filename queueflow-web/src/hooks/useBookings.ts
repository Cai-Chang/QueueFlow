import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookingApi } from '@/api/bookings'
import { toast } from 'sonner'
import type { CreateBookingRequest, CancelBookingRequest } from '@/types/api'

export function useMyBookings(status?: string) {
  return useQuery({
    queryKey: ['myBookings', status],
    queryFn: () => bookingApi.myBookings({ status }),
  })
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingApi.detail(id),
    enabled: !!id,
  })
}

export function useCreateBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateBookingRequest) => bookingApi.create(data),
    onSuccess: () => {
      toast.success('预约成功！')
      qc.invalidateQueries({ queryKey: ['myBookings'] })
      qc.invalidateQueries({ queryKey: ['schedules'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '预约失败')
    },
  })
}

export function useCancelBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CancelBookingRequest }) =>
      bookingApi.cancel(id, data),
    onSuccess: () => {
      toast.success('预约已取消')
      qc.invalidateQueries({ queryKey: ['myBookings'] })
      qc.invalidateQueries({ queryKey: ['booking'] })
      qc.invalidateQueries({ queryKey: ['schedules'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '取消失败')
    },
  })
}
