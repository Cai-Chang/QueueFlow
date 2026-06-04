import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarCheck, ListOrdered, Bell, Grid3X3, ArrowRight } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import AnimatedContainer, { AnimatedItem } from '@/components/shared/AnimatedContainer'
import GlassCard from '@/components/shared/GlassCard'
import StatusBadge from '@/components/shared/StatusBadge'
import EmptyState from '@/components/shared/EmptyState'
import { StatsCardSkeleton } from '@/components/shared/LoadingSkeleton'
import { useAuth } from '@/hooks/useAuth'
import { useMyBookings } from '@/hooks/useBookings'
import { useMyWaitlists } from '@/hooks/useWaitlists'
import { useNotifications } from '@/hooks/useNotifications'
import { getTimeOfDay, formatDate, formatTime } from '@/lib/utils'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const { data: bookings, isLoading: bookingsLoading } = useMyBookings()
  const { data: waitlists, isLoading: waitlistsLoading } = useMyWaitlists('WAITING')
  const { data: notifications, isLoading: notifsLoading } = useNotifications()

  const isLoading = bookingsLoading || waitlistsLoading || notifsLoading

  const activeBookings = bookings?.filter((b) => b.status === 'BOOKED') ?? []
  const waitingCount = waitlists?.filter((w) => w.status === 'WAITING').length ?? 0
  const unreadNotifs = notifications?.filter((n) => n.status !== 'READ').length ?? 0

  const stats = [
    {
      title: '预约总数',
      value: bookings?.length ?? 0,
      icon: CalendarCheck,
      color: 'from-blue-400 to-cyan-500',
    },
    {
      title: '有效预约',
      value: activeBookings.length,
      icon: CalendarCheck,
      color: 'from-emerald-400 to-green-500',
    },
    {
      title: '排队中',
      value: waitingCount,
      icon: ListOrdered,
      color: 'from-amber-400 to-orange-500',
    },
    {
      title: '未读通知',
      value: unreadNotifs,
      icon: Bell,
      color: 'from-violet-400 to-purple-500',
    },
  ]

  return (
    <PageTransition>
      {/* 欢迎区域 */}
      <motion.div
        className="glass mb-8 rounded-3xl p-8 shadow-glass"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {getTimeOfDay()}，{user?.username || '用户'}
        </h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          欢迎使用 QueueFlow 智能排队预约系统
          {isAdmin && (
            <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
              管理员
            </span>
          )}
        </p>
      </motion.div>

      {/* 统计卡片 */}
      {isLoading ? (
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <StatsCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              <GlassCard>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{stat.title}</p>
                    <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-gray-100">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 近期预约 */}
        <GlassCard>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">近期预约</h2>
            <button
              onClick={() => navigate('/bookings')}
              className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600"
            >
              查看全部 <ArrowRight size={14} />
            </button>
          </div>
          {activeBookings.length === 0 ? (
            <EmptyState
              icon="📋"
              title="暂无预约"
              description="浏览资源并选择一个时段来预约"
              action={
                <button
                  onClick={() => navigate('/resources')}
                  className="rounded-xl bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600"
                >
                  浏览资源
                </button>
              }
            />
          ) : (
            <div className="space-y-3">
              {activeBookings.slice(0, 5).map((booking) => (
                <div
                  key={booking.id}
                  className="flex cursor-pointer items-center justify-between rounded-xl p-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  onClick={() => navigate(`/bookings/${booking.id}`)}
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {booking.resourceName || `资源 #${booking.resourceId}`}
                    </p>
                    <p className="text-xs text-gray-400">
                      {booking.scheduleDate} {booking.startTime ? formatTime(booking.startTime) : ''}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} size="sm" />
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* 近期通知 */}
        <GlassCard>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">近期通知</h2>
            <button
              onClick={() => navigate('/notifications')}
              className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600"
            >
              查看全部 <ArrowRight size={14} />
            </button>
          </div>
          {!notifications || notifications.length === 0 ? (
            <EmptyState
              icon="🔔"
              title="暂无通知"
              description="您会在这里看到预约和排队相关的通知"
            />
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 5).map((notif) => (
                <div
                  key={notif.id}
                  className={`rounded-xl p-3 ${notif.status !== 'READ' ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    {notif.status !== 'READ' && <span className="h-2 w-2 rounded-full bg-blue-500" />}
                    <p className={`text-sm ${notif.status !== 'READ' ? 'font-medium text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
                      {notif.title}
                    </p>
                  </div>
                  <p className="mt-1 ml-4 text-xs text-gray-400">
                    {notif.createdAt ? formatDate(notif.createdAt) : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* 快速操作 */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <GlassCard hover onClick={() => navigate('/resources')}>
          <div className="text-center">
            <Grid3X3 className="mx-auto h-6 w-6 text-blue-500" />
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">浏览资源</p>
          </div>
        </GlassCard>
        <GlassCard hover onClick={() => navigate('/bookings')}>
          <div className="text-center">
            <CalendarCheck className="mx-auto h-6 w-6 text-emerald-500" />
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">我的预约</p>
          </div>
        </GlassCard>
        <GlassCard hover onClick={() => navigate('/waitlists')}>
          <div className="text-center">
            <ListOrdered className="mx-auto h-6 w-6 text-amber-500" />
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">我的排队</p>
          </div>
        </GlassCard>
        <GlassCard hover onClick={() => navigate('/notifications')}>
          <div className="text-center">
            <Bell className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">通知中心</p>
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  )
}
