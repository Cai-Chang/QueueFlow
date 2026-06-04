import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, Users, Calendar, Stethoscope, Monitor, DoorOpen, GraduationCap } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import GlassCard from '@/components/shared/GlassCard'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import { Skeleton, CardSkeleton } from '@/components/shared/LoadingSkeleton'
import { useResource } from '@/hooks/useResources'
import { useSchedules } from '@/hooks/useSchedules'
import { useCreateBooking } from '@/hooks/useBookings'
import { useJoinWaitlist } from '@/hooks/useWaitlists'
import { RESOURCE_TYPES } from '@/lib/constants'
import { formatTime } from '@/lib/utils'
import type { ResourceType } from '@/types/models'

const typeIconMap: Record<ResourceType, React.ElementType> = {
  DOCTOR: Stethoscope,
  WINDOW: Monitor,
  ROOM: DoorOpen,
  COURSE: GraduationCap,
}

export default function ResourceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const resourceId = id!

  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [showBookingConfirm, setShowBookingConfirm] = useState<string | null>(null)
  const [showWaitlistConfirm, setShowWaitlistConfirm] = useState<string | null>(null)

  const { data: resource, isLoading: resLoading } = useResource(resourceId)
  const { data: schedules, isLoading: schLoading, refetch: refetchSchedules } = useSchedules(resourceId, selectedDate)
  const createBooking = useCreateBooking()
  const joinWaitlist = useJoinWaitlist()

  const Icon = typeIconMap[resource?.type as ResourceType] || Monitor
  const typeLabel = RESOURCE_TYPES.find((t) => t.value === resource?.type)?.label || resource?.type

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return format(d, 'yyyy-MM-dd')
  })

const handleBook = (scheduleId: string) => {
    createBooking.mutate({ scheduleId }, {
      onSuccess: () => {
        setShowBookingConfirm(null)
        refetchSchedules()
      },
    })
  }

const handleJoinWaitlist = (scheduleId: string) => {
    joinWaitlist.mutate({ scheduleId }, {
      onSuccess: () => {
        setShowWaitlistConfirm(null)
      },
    })
  }

  if (resLoading) {
    return (
      <PageTransition>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <CardSkeleton />
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Skeleton key={i} className="h-10 w-20 rounded-xl" />
            ))}
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      </PageTransition>
    )
  }

  if (!resource) {
    return <PageTransition><ErrorState message="资源不存在" onRetry={() => navigate('/resources')} /></PageTransition>
  }

  return (
    <PageTransition>
      {/* 返回按钮 */}
      <button
        onClick={() => navigate('/resources')}
        className="mb-6 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <ArrowLeft size={16} />
        返回资源列表
      </button>

      {/* 资源信息 */}
      <GlassCard className="mb-8">
        <div className="flex items-start gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 shadow-lg shadow-blue-500/25">
            <Icon className="h-8 w-8 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{resource.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                {typeLabel}
              </span>
              {resource.location && <span>{resource.location}</span>}
              <StatusBadge status={resource.status === 1 ? 'BOOKED' : 'CANCELLED'} />
            </div>
            {resource.description && (
              <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {resource.description}
              </p>
            )}
          </div>
        </div>
      </GlassCard>

      {/* 日期选择 */}
      <div className="mb-6">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
          <Calendar size={20} />
          选择日期
        </h2>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {dates.map((date) => (
            <motion.button
              key={date}
              onClick={() => setSelectedDate(date)}
              className={`flex-shrink-0 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                selectedDate === date
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
                  : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
              whileTap={{ scale: 0.95 }}
            >
              <div>
                {date === format(new Date(), 'yyyy-MM-dd') ? '今天' : format(new Date(date), 'M/d')}
              </div>
              <div className="text-xs opacity-70">
                {['周日', '周一', '周二', '周三', '周四', '周五', '周六'][new Date(date).getDay()]}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* 时段列表 */}
      <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
        <Clock size={20} />
        可预约时段
      </h2>

      {schLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : !schedules || schedules.length === 0 ? (
        <EmptyState
          icon="📅"
          title="暂无可预约时段"
          description={`${selectedDate} 没有开放的排期`}
        />
      ) : (
        <div className="space-y-4">
          {schedules.map((schedule) => {
            const isFull = schedule.availableCount <= 0
            const isClosed = schedule.status === 0
            const percent = schedule.capacity > 0
              ? Math.round((schedule.availableCount / schedule.capacity) * 100)
              : 0

            return (
              <motion.div
                key={schedule.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <GlassCard className={`${isClosed ? 'opacity-60' : ''}`}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20">
                        <Clock className="h-6 w-6 text-blue-500" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {formatTime(schedule.startTime)} - {formatTime(schedule.endTime)}
                          </span>
                          <StatusBadge
                            status={isClosed ? 'CANCELLED' : isFull ? 'EXPIRED' : 'BOOKED'}
                            size="sm"
                          />
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <Users size={14} />
                          <span>剩余 {schedule.availableCount}/{schedule.capacity}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* 容量进度条 */}
                      <div className="hidden w-24 sm:block">
                        <div className="mb-1 flex justify-between text-xs text-gray-400">
                          <span>容量</span>
                          <span>{percent}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-gray-200 dark:bg-gray-700">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isFull
                                ? 'bg-red-500'
                                : percent < 30
                                  ? 'bg-orange-400'
                                  : 'bg-green-500'
                            }`}
                            style={{ width: `${isFull ? 100 : 100 - percent}%` }}
                          />
                        </div>
                      </div>

                      {isClosed ? (
                        <span className="rounded-xl bg-gray-100 px-4 py-2.5 text-sm text-gray-400 dark:bg-gray-800">
                          已关闭
                        </span>
                      ) : isFull ? (
                        <motion.button
                          onClick={() => setShowWaitlistConfirm(schedule.id)}
                          className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-700 transition-colors hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-400 dark:hover:bg-amber-900/40"
                          whileTap={{ scale: 0.95 }}
                        >
                          加入排队
                        </motion.button>
                      ) : (
                        <motion.button
                          onClick={() => setShowBookingConfirm(schedule.id)}
                          className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-shadow hover:shadow-xl hover:shadow-blue-500/30"
                          whileTap={{ scale: 0.95 }}
                        >
                          立即预约
                        </motion.button>
                      )}
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* 预约确认弹窗 */}
      <ConfirmDialog
        open={showBookingConfirm !== null}
        onClose={() => setShowBookingConfirm(null)}
        onConfirm={() => showBookingConfirm && handleBook(showBookingConfirm)}
        title="确认预约"
        description={`确定要预约 ${resource.name} 的此时段吗？`}
        confirmText="确认预约"
        loading={createBooking.isPending}
      />

      {/* 排队确认弹窗 */}
      <ConfirmDialog
        open={showWaitlistConfirm !== null}
        onClose={() => setShowWaitlistConfirm(null)}
        onConfirm={() => showWaitlistConfirm && handleJoinWaitlist(showWaitlistConfirm)}
        title="加入排队"
        description="该时段已满，加入排队后如果有用户取消预约，系统将自动为您预约。确定要加入排队吗？"
        confirmText="加入排队"
        loading={joinWaitlist.isPending}
      />
    </PageTransition>
  )
}
