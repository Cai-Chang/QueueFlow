import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, Clock, Hash, AlertCircle } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import GlassCard from '@/components/shared/GlassCard'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import ErrorState from '@/components/shared/ErrorState'
import { Skeleton } from '@/components/shared/LoadingSkeleton'
import { useBooking, useCancelBooking } from '@/hooks/useBookings'
import { formatDate, formatTime } from '@/lib/utils'

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const bookingId = id!

  const [showCancel, setShowCancel] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  const { data: booking, isLoading, isError, refetch } = useBooking(bookingId)
  const cancelBooking = useCancelBooking()

  const handleCancel = () => {
    cancelBooking.mutate(
      { id: bookingId, data: { cancelReason: cancelReason || '用户主动取消' } },
      {
        onSuccess: () => {
          setShowCancel(false)
          refetch()
        },
      },
    )
  }

  if (isLoading) {
    return (
      <PageTransition>
        <Skeleton className="mb-6 h-6 w-32" />
        <div className="space-y-6">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      </PageTransition>
    )
  }

  if (isError || !booking) {
    return (
      <PageTransition>
        <ErrorState message="预约不存在或加载失败" onRetry={() => navigate('/bookings')} />
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <button
        onClick={() => navigate('/bookings')}
        className="mb-6 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        <ArrowLeft size={16} />
        返回我的预约
      </button>

      {/* 预约状态头部 */}
      <GlassCard className="mb-6">
        <div className="flex flex-col items-center text-center sm:flex-row sm:text-left">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-900/20">
            <CalendarCheck className="h-8 w-8 text-blue-500" />
          </div>
          <div className="mt-4 sm:ml-5 sm:mt-0">
            <div className="flex items-center justify-center gap-3 sm:justify-start">
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {booking.resourceName || `资源 #${booking.resourceId}`}
              </h1>
              <StatusBadge status={booking.status} size="md" pulsing={booking.status === 'BOOKED'} />
            </div>
            <p className="mt-2 font-mono text-sm text-gray-400">
              <Hash size={12} className="inline mr-1" />
              {booking.bookingNo}
            </p>
          </div>
        </div>
      </GlassCard>

      {/* 详细信息 */}
      <GlassCard className="mb-6">
        <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">预约详情</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">预约时间</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {booking.scheduleDate || '—'} {booking.startTime ? formatTime(booking.startTime) : ''}
                {booking.endTime ? ` - ${formatTime(booking.endTime)}` : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CalendarCheck className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">创建时间</p>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {booking.bookedAt ? formatDate(booking.bookedAt) : '—'}
              </p>
            </div>
          </div>
          {booking.cancelledAt && (
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-400" />
              <div>
                <p className="text-xs text-red-400">取消时间</p>
                <p className="text-sm font-medium text-red-600 dark:text-red-400">
                  {formatDate(booking.cancelledAt)}
                </p>
              </div>
            </div>
          )}
          {booking.cancelReason && (
            <div className="flex items-start gap-3 sm:col-span-2">
              <AlertCircle className="mt-0.5 h-5 w-5 text-gray-400" />
              <div>
                <p className="text-xs text-gray-400">取消原因</p>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {booking.cancelReason}
                </p>
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {/* 操作 */}
      {booking.status === 'BOOKED' && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowCancel(true)}
            className="rounded-xl border border-red-200 bg-white px-6 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-800 dark:bg-gray-800 dark:hover:bg-red-900/20"
          >
            取消预约
          </button>
        </div>
      )}

      <ConfirmDialog
        open={showCancel}
        onClose={() => { setShowCancel(false); setCancelReason('') }}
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
