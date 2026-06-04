import { useQuery } from '@tanstack/react-query'
import { scheduleApi } from '@/api/schedules'

export function useSchedules(resourceId: string, date: string) {
  return useQuery({
    queryKey: ['schedules', resourceId, date],
    queryFn: () => scheduleApi.listByResourceAndDate(resourceId, date),
    enabled: !!resourceId && !!date,
  })
}
