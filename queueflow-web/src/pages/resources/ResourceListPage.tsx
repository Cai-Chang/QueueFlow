import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Stethoscope, Monitor, DoorOpen, GraduationCap } from 'lucide-react'
import PageTransition from '@/components/shared/PageTransition'
import AnimatedContainer, { AnimatedItem } from '@/components/shared/AnimatedContainer'
import GlassCard from '@/components/shared/GlassCard'
import PageHeader from '@/components/shared/PageHeader'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import { CardSkeleton } from '@/components/shared/LoadingSkeleton'
import { useResources } from '@/hooks/useResources'
import { RESOURCE_TYPES } from '@/lib/constants'
import type { ResourceType } from '@/types/models'

const typeIconMap: Record<ResourceType, React.ElementType> = {
  DOCTOR: Stethoscope,
  WINDOW: Monitor,
  ROOM: DoorOpen,
  COURSE: GraduationCap,
}

const typeColorMap: Record<ResourceType, string> = {
  DOCTOR: 'from-blue-400 to-cyan-500',
  WINDOW: 'from-violet-400 to-purple-500',
  ROOM: 'from-emerald-400 to-green-500',
  COURSE: 'from-orange-400 to-amber-500',
}

export default function ResourceListPage() {
  const navigate = useNavigate()
  const [type, setType] = useState<string>('')
  const [keyword, setKeyword] = useState('')
  const [searchInput, setSearchInput] = useState('')

  const { data: resources, isLoading, isError, refetch } = useResources({
    type: type || undefined,
    keyword: keyword || undefined,
  })

  const handleSearch = () => {
    setKeyword(searchInput)
  }

  return (
    <PageTransition>
      <PageHeader
        title="资源浏览"
        description="选择您需要的预约资源"
      />

      {/* 搜索和筛选 */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="搜索资源名称或位置..."
            className="w-full rounded-2xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setType('')}
            className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
              !type
                ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
                : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
            }`}
          >
            全部
          </button>
          {RESOURCE_TYPES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setType(type === value ? '' : value)}
              className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                type === value
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
                  : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 资源列表 */}
      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !resources || resources.length === 0 ? (
        <EmptyState
          icon="📦"
          title="暂无资源"
          description={keyword || type ? '没有找到匹配的资源，请尝试其他筛选条件' : '当前没有可预约的资源'}
        />
      ) : (
        <AnimatedContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((resource) => {
            const Icon = typeIconMap[resource.type] || Monitor
            const colorGradient = typeColorMap[resource.type] || 'from-gray-400 to-gray-500'
            return (
              <AnimatedItem key={resource.id}>
                <GlassCard hover onClick={() => navigate(`/resources/${resource.id}`)}>
                  <div className="flex items-start gap-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${colorGradient} shadow-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {resource.name}
                      </h3>
                      <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                        {RESOURCE_TYPES.find((t) => t.value === resource.type)?.label || resource.type}
                        {resource.location && ` · ${resource.location}`}
                      </p>
                    </div>
                  </div>
                  {resource.description && (
                    <p className="mt-4 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                      {resource.description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      resource.status === 1
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${resource.status === 1 ? 'bg-green-500' : 'bg-gray-400'}`} />
                      {resource.status === 1 ? '可预约' : '已关闭'}
                    </span>
                    <span className="text-sm font-medium text-blue-500">查看详情 →</span>
                  </div>
                </GlassCard>
              </AnimatedItem>
            )
          })}
        </AnimatedContainer>
      )}
    </PageTransition>
  )
}
