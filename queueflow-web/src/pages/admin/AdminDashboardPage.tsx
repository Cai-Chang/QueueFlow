import { motion } from 'framer-motion'
import { Package, CalendarCheck, ListOrdered, TrendingUp } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import PageHeader from '@/components/shared/PageHeader'
import GlassCard from '@/components/shared/GlassCard'
import StatsCard from '@/components/charts/StatsCard'
import { StatsCardSkeleton } from '@/components/shared/LoadingSkeleton'
import { useResources } from '@/hooks/useResources'
import { useMyBookings } from '@/hooks/useBookings'
import { useMyWaitlists } from '@/hooks/useWaitlists'

export default function AdminDashboardPage() {
  const { data: resources, isLoading: resLoading } = useResources()
  const { data: bookings, isLoading: bookingsLoading } = useMyBookings()
  const { data: waitlists, isLoading: waitlistsLoading } = useMyWaitlists()

  const isLoading = resLoading || bookingsLoading || waitlistsLoading

  const totalResources = resources?.length ?? 0
  const totalBookings = bookings?.length ?? 0
  const activeBookings = bookings?.filter((b) => b.status === 'BOOKED').length ?? 0
  const waitingCount = waitlists?.filter((w) => w.status === 'WAITING').length ?? 0

  return (
    <PageTransition>
      <PageHeader
        title="管理后台"
        description="系统数据概览"
      />

      {/* 统计卡片 */}
      {isLoading ? (
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <StatsCardSkeleton key={i} />)}
        </div>
      ) : (
        <motion.div
          className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <StatsCard
            title="资源总数"
            value={totalResources}
            icon={Package}
            color="from-blue-400 to-cyan-500"
          />
          <StatsCard
            title="预约总数"
            value={totalBookings}
            icon={CalendarCheck}
            color="from-violet-400 to-purple-500"
          />
          <StatsCard
            title="有效预约"
            value={activeBookings}
            icon={TrendingUp}
            color="from-emerald-400 to-green-500"
          />
          <StatsCard
            title="排队中"
            value={waitingCount}
            icon={ListOrdered}
            color="from-amber-400 to-orange-500"
          />
        </motion.div>
      )}

      {/* 资源概览 */}
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">资源概览</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-700" />
              ))}
            </div>
          ) : !resources || resources.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">暂无资源数据</p>
          ) : (
            <div className="space-y-2">
              {resources.slice(0, 8).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <div>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{r.name}</span>
                    <span className="ml-2 text-xs text-gray-400">{r.location}</span>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    r.status === 1
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {r.status === 1 ? '启用' : '禁用'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">近期预约</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 animate-pulse rounded-lg bg-gray-100 dark:bg-gray-700" />
              ))}
            </div>
          ) : !bookings || bookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">暂无预约数据</p>
          ) : (
            <div className="space-y-2">
              {bookings.slice(0, 8).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                >
                  <div>
                    <span className="text-xs font-mono text-gray-400">{b.bookingNo}</span>
                    <span className="ml-2 text-sm text-gray-900 dark:text-gray-100">
                      {b.resourceName || `资源#${b.resourceId}`}
                    </span>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    b.status === 'BOOKED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                    b.status === 'COMPLETED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                    'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {b.status === 'BOOKED' ? '已预约' : b.status === 'COMPLETED' ? '已完成' : '已取消'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* 快速操作 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <GlassCard hover onClick={() => window.location.href = '/admin/resources'}>
          <div className="text-center">
            <Package className="mx-auto h-6 w-6 text-blue-500" />
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">管理资源</p>
          </div>
        </GlassCard>
        <GlassCard hover onClick={() => window.location.href = '/admin/schedules'}>
          <div className="text-center">
            <CalendarCheck className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">管理排期</p>
          </div>
        </GlassCard>
        <GlassCard hover onClick={() => window.location.href = '/resources'}>
          <div className="text-center">
            <TrendingUp className="mx-auto h-6 w-6 text-emerald-500" />
            <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">用户端浏览</p>
          </div>
        </GlassCard>
      </div>
    </PageTransition>
  )
}
