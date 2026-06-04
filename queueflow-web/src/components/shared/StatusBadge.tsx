import { cn } from '@/lib/utils'
import { BOOKING_STATUS_MAP, WAITLIST_STATUS_MAP } from '@/lib/constants'

interface StatusBadgeProps {
  status: string
  size?: 'sm' | 'md' | 'lg'
  pulsing?: boolean
  className?: string
}

export default function StatusBadge({ status, size = 'md', pulsing = false, className }: StatusBadgeProps) {
  const config =
    BOOKING_STATUS_MAP[status] || WAITLIST_STATUS_MAP[status] || { label: status, color: 'bg-gray-100 text-gray-600' }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        config.color,
        sizeClasses[size],
        pulsing && 'animate-pulse-soft',
        className,
      )}
    >
      {pulsing && (
        <span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
      )}
      {config.label}
    </span>
  )
}
