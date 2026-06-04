import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, Ban } from 'lucide-react'
import { format } from 'date-fns'
import PageTransition from '@/components/shared/PageTransition'
import PageHeader from '@/components/shared/PageHeader'
import GlassCard from '@/components/shared/GlassCard'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import { TableSkeleton } from '@/components/shared/LoadingSkeleton'
import { useResources } from '@/hooks/useResources'
import { useSchedules } from '@/hooks/useSchedules'
import { useCreateSchedule, useCloseSchedule } from '@/hooks/useAdmin'
import { createScheduleSchema, type CreateScheduleFormData } from '@/types/forms'
import { formatTime } from '@/lib/utils'

export default function ScheduleManagePage() {
  const [showForm, setShowForm] = useState(false)
  const [closeId, setCloseId] = useState<string | null>(null)
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))

  const { data: resources } = useResources()
  const { data: schedules, isLoading, isError, refetch } = useSchedules(
    selectedResourceId || '',
    selectedDate,
  )
  const createSchedule = useCreateSchedule()
  const closeSchedule = useCloseSchedule()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CreateScheduleFormData>({
    resolver: zodResolver(createScheduleSchema),
  })

  const openCreate = () => {
    reset({
      resourceId: selectedResourceId || '',
      date: selectedDate,
      startTime: '09:00',
      endTime: '10:00',
      capacity: 10,
    })
    setShowForm(true)
  }

  const onSubmit = (data: CreateScheduleFormData) => {
    createSchedule.mutate(data, { onSuccess: () => setShowForm(false) })
  }

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return format(d, 'yyyy-MM-dd')
  })

  return (
    <PageTransition>
      <PageHeader
        title="排期管理"
        description="为资源创建和管理可预约时段"
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600"
          >
            <Plus size={16} />
            创建排期
          </button>
        }
      />

      {/* 筛选 */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <select
          value={selectedResourceId || ''}
          onChange={(e) => setSelectedResourceId(e.target.value || null)}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
        >
          <option value="">选择资源...</option>
          {resources?.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        <div className="flex flex-wrap gap-2">
          {dates.map((date) => (
            <button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                selectedDate === date
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
                  : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              {date === format(new Date(), 'yyyy-MM-dd') ? '今天' : date.slice(5)}
            </button>
          ))}
        </div>
      </div>

      {/* 排期列表 */}
      {!selectedResourceId ? (
        <EmptyState icon="📅" title="请选择资源" description="先选择一个资源来查看其排期" />
      ) : isLoading ? (
        <TableSkeleton rows={5} />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !schedules || schedules.length === 0 ? (
        <EmptyState
          icon="📅"
          title="该日期暂无排期"
          description={`${selectedDate} 没有开放的排期时段`}
          action={
            <button onClick={openCreate} className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-600">
              创建排期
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
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">日期</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">时间</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">容量</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">状态</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {schedules.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                    <td className="px-6 py-4 text-sm text-gray-400 font-mono">{s.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">{s.scheduleDate}</td>
                    <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                      {formatTime(s.startTime)} - {formatTime(s.endTime)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <span className="font-medium text-gray-900 dark:text-gray-100">{s.availableCount}</span>
                      <span className="text-gray-400">/{s.capacity}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        s.status === 1
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {s.status === 1 ? '开放' : '关闭'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {s.status === 1 && (
                          <button
                            onClick={() => setCloseId(s.id)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                            title="关闭排期"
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

      {/* 创建排期弹窗 */}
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
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">创建排期</h3>
                <button onClick={() => setShowForm(false)} className="rounded-lg p-1 text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">资源</label>
                  <select
                    {...register('resourceId', { valueAsNumber: true })}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  >
                    <option value="0">请选择资源</option>
                    {resources?.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                  {errors.resourceId && <p className="mt-1 text-xs text-red-500">{errors.resourceId.message}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">日期</label>
                  <input
                    type="date"
                    {...register('date')}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  />
                  {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">开始时间</label>
                    <input
                      type="time"
                      {...register('startTime')}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                    {errors.startTime && <p className="mt-1 text-xs text-red-500">{errors.startTime.message}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">结束时间</label>
                    <input
                      type="time"
                      {...register('endTime')}
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    />
                    {errors.endTime && <p className="mt-1 text-xs text-red-500">{errors.endTime.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">容量</label>
                  <input
                    type="number"
                    {...register('capacity', { valueAsNumber: true })}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  />
                  {errors.capacity && <p className="mt-1 text-xs text-red-500">{errors.capacity.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={createSchedule.isPending}
                  className="w-full rounded-xl bg-blue-500 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
                >
                  {createSchedule.isPending ? '创建中...' : '创建排期'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={closeId !== null}
        onClose={() => setCloseId(null)}
        onConfirm={() => {
          if (closeId) closeSchedule.mutate(closeId, { onSuccess: () => setCloseId(null) })
        }}
        title="关闭排期"
        description="关闭后用户将无法预约此时段。确定要继续吗？"
        confirmText="确认关闭"
        variant="danger"
        loading={closeSchedule.isPending}
      />
    </PageTransition>
  )
}
