import { useQuery } from '@tanstack/react-query'
import { notificationApi } from '@/api/notifications'

export function useNotifications(status?: string) {
  return useQuery({
    queryKey: ['notifications', status],
    queryFn: () => notificationApi.myNotifications({ status }),
    refetchInterval: 15_000, // 15秒轮询
  })
}
