import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Ban, X } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import PageHeader from '@/components/shared/PageHeader'
import GlassCard from '@/components/shared/GlassCard'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import { TableSkeleton } from '@/components/shared/LoadingSkeleton'
import { useResources } from '@/hooks/useResources'
import { useCreateResource, useUpdateResource, useDisableResource } from '@/hooks/useAdmin'
import { createResourceSchema, type CreateResourceFormData } from '@/types/forms'
import { RESOURCE_TYPES } from '@/lib/constants'

export default function ResourceManagePage() {
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [disableId, setDisableId] = useState<string | null>(null)

  const { data: resources, isLoading, isError, refetch } = useResources()
  const createResource = useCreateResource()
  const updateResource = useUpdateResource()
  const disableResource = useDisableResource()

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<CreateResourceFormData>({
    resolver: zodResolver(createResourceSchema),
  })

  const openCreate = () => {
    setEditId(null)
    reset({ name: '', type: '', description: '', location: '' })
    setShowForm(true)
  }

  const openEdit = (resource: NonNullable<typeof resources>[number]) => {
    setEditId(resource.id)
    setValue('name', resource.name)
    setValue('type', resource.type)
    setValue('description', resource.description)
    setValue('location', resource.location)
    setShowForm(true)
  }

  const onSubmit = (data: CreateResourceFormData) => {
    if (editId) {
      updateResource.mutate(
        { id: editId, data },
        { onSuccess: () => setShowForm(false) },
      )
    } else {
      createResource.mutate(data, { onSuccess: () => setShowForm(false) })
    }
  }

  return (
    <PageTransition>
      <PageHeader
        title="资源管理"
        description="创建和管理预约资源"
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600"
          >
            <Plus size={16} />
            创建资源
          </button>
        }
      />

      {isLoading ? (
        <TableSkeleton rows={5} />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !resources || resources.length === 0 ? (
        <EmptyState
          icon="📦"
          title="暂无资源"
          description="创建您的第一个预约资源"
          action={
            <button onClick={openCreate} className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-600">
              创建资源
            </button>
          }
        />
      ) : (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">ID</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">名称</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">类型</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">位置</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">状态</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {resources.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                    <td className="px-6 py-4 text-sm text-gray-400 font-mono">{r.id}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">{r.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {RESOURCE_TYPES.find((t) => t.value === r.type)?.label || r.type}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">{r.location}</td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        r.status === 1
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {r.status === 1 ? '启用' : '禁用'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(r)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-blue-500 dark:hover:bg-gray-800"
                          title="编辑"
                        >
                          <Pencil size={16} />
                        </button>
                        {r.status === 1 && (
                          <button
                            onClick={() => setDisableId(r.id)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                            title="禁用"
                          >
                            <Ban size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* 创建/编辑弹窗 */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
            />
            <motion.div
              className="glass-strong relative z-10 w-full max-w-lg rounded-2xl p-6 shadow-glass-lg"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {editId ? '编辑资源' : '创建资源'}
                </h3>
                <button onClick={() => setShowForm(false)} className="rounded-lg p-1 text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">名称</label>
                  <input
                    {...register('name')}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    placeholder="资源名称"
                  />
                  {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">类型</label>
                  <select
                    {...register('type')}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  >
                    <option value="">请选择类型</option>
                    {RESOURCE_TYPES.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  {errors.type && <p className="mt-1 text-xs text-red-500">{errors.type.message}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">描述</label>
                  <textarea
                    {...register('description')}
                    rows={2}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    placeholder="资源描述"
                  />
                  {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">位置</label>
                  <input
                    {...register('location')}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    placeholder="资源位置"
                  />
                  {errors.location && <p className="mt-1 text-xs text-red-500">{errors.location.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={createResource.isPending || updateResource.isPending}
                  className="w-full rounded-xl bg-blue-500 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
                >
                  {createResource.isPending || updateResource.isPending ? '保存中...' : editId ? '保存更改' : '创建资源'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={disableId !== null}
        onClose={() => setDisableId(null)}
        onConfirm={() => {
          if (disableId) disableResource.mutate(disableId, { onSuccess: () => setDisableId(null) })
        }}
        title="禁用资源"
        description="禁用后用户将无法预约此资源。确定要继续吗？"
        confirmText="确认禁用"
        variant="danger"
        loading={disableResource.isPending}
      />
    </PageTransition>
  )
}
