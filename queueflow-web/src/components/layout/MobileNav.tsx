import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Grid3X3, CalendarCheck, ListOrdered, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '首页' },
  { to: '/resources', icon: Grid3X3, label: '资源' },
  { to: '/bookings', icon: CalendarCheck, label: '预约' },
  { to: '/waitlists', icon: ListOrdered, label: '排队' },
  { to: '/notifications', icon: Bell, label: '通知' },
]

export default function MobileNav() {
  const location = useLocation()

  return (
    <nav className="glass fixed bottom-0 left-0 right-0 z-30 border-t border-white/20 px-2 pb-safe lg:hidden dark:border-gray-700/30">
      <div className="flex items-center justify-around py-2">
        {navItems.map(({ to, icon: Icon, label }) => {
          const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
          return (
            <NavLink
              key={to}
              to={to}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors',
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-500 dark:text-gray-400',
              )}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
