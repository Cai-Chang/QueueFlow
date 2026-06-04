import GlassCard from './GlassCard'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
  className?: string
}

export default function ErrorState({
  message = '加载失败，请稍后重试',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 ${className || ''}`}>
      <span className="text-5xl">⚠️</span>
      <h3 className="mt-4 text-lg font-semibold text-gray-700 dark:text-gray-300">出错了</h3>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-6 rounded-xl bg-blue-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600 active:scale-95"
        >
          重新加载
        </button>
      )}
    </div>
  )
}
