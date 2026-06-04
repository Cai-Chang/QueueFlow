import { useQuery } from '@tanstack/react-query'
import { resourceApi } from '@/api/resources'

export function useResources(params?: { type?: string; keyword?: string }) {
  return useQuery({
    queryKey: ['resources', params],
    queryFn: () => resourceApi.list(params),
  })
}

export function useResource(id: string) {
  return useQuery({
    queryKey: ['resource', id],
    queryFn: () => resourceApi.detail(id),
    enabled: !!id,
  })
}
