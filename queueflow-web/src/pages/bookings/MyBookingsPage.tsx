import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarCheck, Clock, MapPin } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import AnimatedContainer, { AnimatedItem } from '@/components/shared/AnimatedContainer'
import GlassCard from '@/components/shared/GlassCard'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import { CardSkeleton } from '@/components/shared/LoadingSkeleton'
import { useMyBookings, useCancelBooking } from '@/hooks/useBookings'
import { formatDate, formatTime } from '@/lib/utils'
import { RESOURCE_TYPES } from '@/lib/constants'

const tabs = [
  { key: '', label: '全部' },
  { key: 'BOOKED', label: '已预约' },
  { key: 'CANCELLED', label: '已取消' },
  { key: 'COMPLETED', label: '已完成' },
]

export default function MyBookingsPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('')
  const [cancelId, setCancelId] = useState<string | null>(null)
  const [cancelReason, setCancelReason] = useState('')

  const { data: bookings, isLoading, isError, refetch } = useMyBookings(status || undefined)
  const cancelBooking = useCancelBooking()

  const handleCancel = () => {
    if (!cancelId) return
    cancelBooking.mutate(
      { id: cancelId, data: { cancelReason: cancelReason || '用户主动取消' } },
      {
        onSuccess: () => {
          setCancelId(null)
          setCancelReason('')
        },
      },
    )
  }

  return (
    <PageTransition>
      <PageHeader
        title="我的预约"
        description="管理您的所有预约记录"
        action={
          <button
            onClick={() => navigate('/resources')}
            className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600"
          >
            浏览资源
          </button>
        }
      />

      {/* 状态筛选 */}
      <div className="mb-6 flex gap-2 border-b border-gray-200 pb-4 dark:border-gray-700">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setStatus(key)}
            className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              status === key
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            {label}
            {status === key && (
              <motion.div
                className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-blue-500"
                layoutId="bookingTab"
              />
            )}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !bookings || bookings.length === 0 ? (
        <EmptyState
          icon="📋"
          title={status ? `没有${tabs.find((t) => t.key === status)?.label || ''}的预约` : '暂无预约记录'}
          description="浏览资源并选择时段来创建预约"
          action={
            <button
              onClick={() => navigate('/resources')}
              className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-600"
            >
              浏览资源
            </button>
          }
        />
      ) : (
        <AnimatedContainer className="space-y-4">
          {bookings.map((booking) => (
            <AnimatedItem key={booking.id}>
              <GlassCard className="cursor-pointer" onClick={() => navigate(`/bookings/${booking.id}`)}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-900/20">
                      <CalendarCheck className="h-6 w-6 text-blue-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                          {booking.resourceName || `资源 #${booking.resourceId}`}
                        </h3>
                        <StatusBadge status={booking.status} size="sm" />
                      </div>
                      <p className="mt-1 text-xs font-mono text-gray-400">
                        {booking.bookingNo}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                        {booking.scheduleDate && (
                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {booking.scheduleDate} {booking.startTime ? formatTime(booking.startTime) : ''}
                            {booking.endTime ? ` - ${formatTime(booking.endTime)}` : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                    <span className="text-xs text-gray-400">
                      {booking.bookedAt ? formatDate(booking.bookedAt, 'short') : ''}
                    </span>
                    {booking.status === 'BOOKED' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setCancelId(booking.id) }}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                      >
                        取消预约
                      </button>
                    )}
                  </div>
                </div>
              </GlassCard>
            </AnimatedItem>
          ))}
        </AnimatedContainer>
      )}

      {/* 取消预约弹窗 */}
      <ConfirmDialog
        open={cancelId !== null}
        onClose={() => { setCancelId(null); setCancelReason('') }}
        onConfirm={handleCancel}
        title="取消预约"
        description={
          <div>
            <p className="mb-3">确定要取消此预约吗？此操作不可撤销。</p>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="请输入取消原因（选填）"
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        }
        confirmText="确认取消"
        variant="danger"
        loading={cancelBooking.isPending}
      />
    </PageTransition>
  )
}
