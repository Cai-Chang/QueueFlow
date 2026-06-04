import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { waitlistApi } from '@/api/waitlists'
import { toast } from 'sonner'
import type { JoinWaitlistRequest } from '@/types/api'

export function useMyWaitlists(status?: string) {
  return useQuery({
    queryKey: ['myWaitlists', status],
    queryFn: () => waitlistApi.myWaitlists({ status }),
  })
}

export function useJoinWaitlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: JoinWaitlistRequest) => waitlistApi.join(data),
    onSuccess: () => {
      toast.success('已加入排队')
      qc.invalidateQueries({ queryKey: ['myWaitlists'] })
      qc.invalidateQueries({ queryKey: ['schedules'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '加入排队失败')
    },
  })
}

export function useCancelWaitlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => waitlistApi.cancel(id),
    onSuccess: () => {
      toast.success('排队已取消')
      qc.invalidateQueries({ queryKey: ['myWaitlists'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '取消失败')
    },
  })
}
