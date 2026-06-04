import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, RefreshCw } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import AnimatedContainer, { AnimatedItem } from '@/components/shared/AnimatedContainer'
import GlassCard from '@/components/shared/GlassCard'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import { CardSkeleton } from '@/components/shared/LoadingSkeleton'
import { useNotifications } from '@/hooks/useNotifications'
import { formatDate } from '@/lib/utils'
import { NOTIFICATION_TYPE_MAP } from '@/lib/constants'

export default function NotificationsPage() {
  const [status, setStatus] = useState('')
  const { data: notifications, isLoading, isError, refetch, isRefetching } = useNotifications(status || undefined)

  return (
    <PageTransition>
      <PageHeader
        title="通知中心"
        description="查看您的所有通知消息"
        action={
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            <RefreshCw size={16} className={isRefetching ? 'animate-spin' : ''} />
            刷新
          </button>
        }
      />

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !notifications || notifications.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="暂无通知"
          description="当有新的预约或排队状态变化时，您会在这里收到通知"
        />
      ) : (
        <AnimatedContainer className="space-y-3">
          {notifications.map((notification) => {
            const typeInfo = NOTIFICATION_TYPE_MAP[notification.type]
            return (
              <AnimatedItem key={notification.id}>
                <GlassCard className={`${notification.status !== 'READ' ? 'ring-1 ring-blue-200 dark:ring-blue-800' : ''}`}>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 text-2xl">
                      {typeInfo?.icon || '📌'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className={`text-sm font-semibold ${notification.status !== 'READ' ? 'text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'}`}>
                          {notification.title}
                        </h3>
                        {notification.status !== 'READ' && (
                          <span className="h-2 w-2 rounded-full bg-blue-500" />
                        )}
                      </div>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {notification.content}
                      </p>
                      <p className="mt-2 text-xs text-gray-400">
                        {notification.createdAt ? formatDate(notification.createdAt) : ''}
                        {typeInfo && <span className="ml-2">· {typeInfo.label}</span>}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              </AnimatedItem>
            )
          })}
        </AnimatedContainer>
      )}

      {/* 自动刷新提示 */}
      <div className="mt-6 text-center">
        <p className="flex items-center justify-center gap-1 text-xs text-gray-400">
          <RefreshCw size={12} className="animate-spin" />
          每15秒自动刷新
        </p>
      </div>
    </PageTransition>
  )
}
