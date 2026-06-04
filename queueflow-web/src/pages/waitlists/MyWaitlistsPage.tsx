import { useState } from 'react'
import { motion } from 'framer-motion'
import { ListOrdered, Clock, Hash } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import AnimatedContainer, { AnimatedItem } from '@/components/shared/AnimatedContainer'
import GlassCard from '@/components/shared/GlassCard'
import PageHeader from '@/components/shared/PageHeader'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import { CardSkeleton } from '@/components/shared/LoadingSkeleton'
import { useMyWaitlists, useCancelWaitlist } from '@/hooks/useWaitlists'
import { formatDate, formatTime } from '@/lib/utils'

const tabs = [
  { key: '', label: '全部' },
  { key: 'WAITING', label: '等待中' },
  { key: 'PROMOTED', label: '已升级' },
  { key: 'CANCELLED', label: '已取消' },
]

export default function MyWaitlistsPage() {
  const [status, setStatus] = useState('')
  const [cancelId, setCancelId] = useState<string | null>(null)

  const { data: waitlists, isLoading, isError, refetch } = useMyWaitlists(status || undefined)
  const cancelWaitlist = useCancelWaitlist()

  return (
    <PageTransition>
      <PageHeader
        title="我的排队"
        description="查看您的排队状态和位置"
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
                layoutId="waitlistTab"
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
      ) : !waitlists || waitlists.length === 0 ? (
        <EmptyState
          icon="🎫"
          title="暂无排队记录"
          description="当预约已满时，您可以选择加入排队等待空位"
        />
      ) : (
        <AnimatedContainer className="space-y-4">
          {waitlists.map((record) => (
            <AnimatedItem key={record.id}>
              <GlassCard>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                      record.status === 'PROMOTED'
                        ? 'bg-green-50 dark:bg-green-900/20'
                        : 'bg-amber-50 dark:bg-amber-900/20'
                    }`}>
                      <ListOrdered className={`h-6 w-6 ${
                        record.status === 'PROMOTED' ? 'text-green-500' : 'text-amber-500'
                      }`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                          {record.resourceName || `资源 #${record.resourceId}`}
                        </h3>
                        <StatusBadge
                          status={record.status}
                          size="sm"
                          pulsing={record.status === 'WAITING'}
                        />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                        {record.scheduleDate && (
                          <span className="flex items-center gap-1">
                            <Clock size={13} />
                            {record.scheduleDate} {record.startTime ? formatTime(record.startTime) : ''}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Hash size={13} />
                          排队号: #{record.queueNo}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                    <span className="text-xs text-gray-400">
                      {record.createdAt ? formatDate(record.createdAt, 'short') : ''}
                    </span>
                    {record.status === 'WAITING' && (
                      <button
                        onClick={() => setCancelId(record.id)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20"
                      >
                        取消排队
                      </button>
                    )}
                  </div>
                </div>
              </GlassCard>
            </AnimatedItem>
          ))}
        </AnimatedContainer>
      )}

      <ConfirmDialog
        open={cancelId !== null}
        onClose={() => setCancelId(null)}
        onConfirm={() => {
          if (cancelId) cancelWaitlist.mutate(cancelId, { onSuccess: () => setCancelId(null) })
        }}
        title="取消排队"
        description="确定要取消此排队吗？"
        confirmText="确认取消"
        variant="danger"
        loading={cancelWaitlist.isPending}
      />
    </PageTransition>
  )
}
