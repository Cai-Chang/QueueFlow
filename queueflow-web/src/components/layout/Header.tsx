import { Menu } from 'lucide-react'
import ThemeToggle from '@/components/shared/ThemeToggle'
import NotificationBell from '@/components/shared/NotificationBell'
import UserMenu from '@/components/shared/UserMenu'

interface HeaderProps {
  onMenuClick: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="glass sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/20 px-4 shadow-sm dark:border-gray-700/30 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <div className="hidden items-center gap-2 lg:flex">
          <span className="gradient-text text-lg font-bold">QueueFlow</span>
          <span className="hidden text-sm text-gray-400 sm:inline">智能排队预约系统</span>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <span className="text-lg font-bold text-gray-900 dark:text-gray-100">QueueFlow</span>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <NotificationBell />
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  )
}
