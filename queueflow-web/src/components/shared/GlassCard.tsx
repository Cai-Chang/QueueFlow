import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  glow?: boolean
  variant?: 'default' | 'elevated' | 'inset'
  onClick?: () => void
}

export default function GlassCard({
  children,
  className,
  hover = false,
  glow = false,
  variant = 'default',
  onClick,
}: GlassCardProps) {
  const variants = {
    default: 'glass shadow-glass',
    elevated: 'glass-strong shadow-glass-lg',
    inset: 'bg-gray-100/50 dark:bg-gray-800/50 border border-gray-200/50 dark:border-gray-700/30',
  }

  const Component = onClick ? motion.button : motion.div

  return (
    <Component
      className={cn(
        'rounded-2xl p-6',
        variants[variant],
        hover && 'glass-hover cursor-pointer',
        glow && 'animate-glow',
        className,
      )}
      onClick={onClick}
      whileHover={hover ? { y: -4, transition: { duration: 0.3 } } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
    >
      {children}
    </Component>
  )
}
