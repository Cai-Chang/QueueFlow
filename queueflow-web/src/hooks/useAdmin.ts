import { useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '@/api/admin'
import { toast } from 'sonner'
import type { CreateResourceRequest, UpdateResourceRequest, CreateScheduleRequest } from '@/types/api'

export function useCreateResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateResourceRequest) => adminApi.createResource(data),
    onSuccess: () => {
      toast.success('资源创建成功')
      qc.invalidateQueries({ queryKey: ['resources'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '创建资源失败')
    },
  })
}

export function useUpdateResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateResourceRequest }) =>
      adminApi.updateResource(id, data),
    onSuccess: () => {
      toast.success('资源更新成功')
      qc.invalidateQueries({ queryKey: ['resources'] })
      qc.invalidateQueries({ queryKey: ['resource'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '更新资源失败')
    },
  })
}

export function useDisableResource() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.disableResource(id),
    onSuccess: () => {
      toast.success('资源已禁用')
      qc.invalidateQueries({ queryKey: ['resources'] })
      qc.invalidateQueries({ queryKey: ['resource'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '禁用资源失败')
    },
  })
}

export function useCreateSchedule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateScheduleRequest) => adminApi.createSchedule(data),
    onSuccess: () => {
      toast.success('排期创建成功')
      qc.invalidateQueries({ queryKey: ['schedules'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '创建排期失败')
    },
  })
}

export function useCloseSchedule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => adminApi.closeSchedule(id),
    onSuccess: () => {
      toast.success('排期已关闭')
      qc.invalidateQueries({ queryKey: ['schedules'] })
    },
    onError: (err: Error) => {
      toast.error(err.message || '关闭排期失败')
    },
  })
}
