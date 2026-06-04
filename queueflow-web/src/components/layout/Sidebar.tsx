import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Grid3X3, CalendarCheck, ListOrdered, Bell, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/resources', icon: Grid3X3, label: '资源浏览' },
  { to: '/bookings', icon: CalendarCheck, label: '我的预约' },
  { to: '/waitlists', icon: ListOrdered, label: '我的排队' },
  { to: '/notifications', icon: Bell, label: '通知中心' },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  return (
    <motion.aside
      className={cn(
        'glass fixed left-0 top-0 z-30 hidden h-screen flex-col border-r border-white/20 shadow-glass transition-all duration-300 dark:border-gray-700/30 lg:flex',
        collapsed ? 'w-20' : 'w-64',
      )}
      animate={{ width: collapsed ? 80 : 256 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {/* Logo */}
      <div className={cn('flex h-16 items-center border-b border-gray-100/50 px-4 dark:border-gray-700/30', collapsed ? 'justify-center' : 'justify-between')}>
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-blue-500/25">
              <span className="text-sm font-bold text-white">Q</span>
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">QueueFlow</span>
          </div>
        )}
        {collapsed && (
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600">
            <span className="text-sm font-bold text-white">Q</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 lg:block"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
          return (
            <NavLink
              key={to}
              to={to}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-blue-50 text-blue-600 shadow-sm dark:bg-blue-900/20 dark:text-blue-400'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200',
                collapsed && 'justify-center px-2',
              )}
            >
              <Icon size={20} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          )
        })}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="border-t border-gray-100/50 p-4 dark:border-gray-700/30">
          <p className="text-xs text-gray-400 dark:text-gray-500">QueueFlow v1.0</p>
        </div>
      )}
    </motion.aside>
  )
}
