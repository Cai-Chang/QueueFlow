import { useState } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { LayoutDashboard, Package, Calendar, ArrowLeft, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import ThemeToggle from '@/components/shared/ThemeToggle'
import UserMenu from '@/components/shared/UserMenu'

const adminNavItems = [
  { to: '/admin', icon: LayoutDashboard, label: '数据概览', exact: true },
  { to: '/admin/resources', icon: Package, label: '资源管理' },
  { to: '/admin/schedules', icon: Calendar, label: '排期管理' },
]

export default function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="mesh-bg min-h-screen">
      {/* Admin Header */}
      <header className="glass sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/20 px-4 shadow-sm dark:border-gray-700/30">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-xl p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:hidden"
          >
            <Menu size={20} />
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 rounded-xl px-2 py-1 text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">返回用户端</span>
          </button>
          <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
            管理员
          </span>
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <UserMenu />
        </div>
      </header>

      {/* Admin Sidebar */}
      <aside
        className={cn(
          'glass fixed left-0 top-16 z-10 hidden h-[calc(100vh-4rem)] w-56 flex-col border-r border-white/20 p-3 shadow-sm dark:border-gray-700/30 lg:flex',
          sidebarOpen ? 'flex' : 'hidden',
        )}
      >
        <nav className="space-y-1">
          {adminNavItems.map(({ to, icon: Icon, label, exact }) => {
            const isActive = exact
              ? location.pathname === to
              : location.pathname.startsWith(to)
            return (
              <NavLink
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-indigo-50 text-indigo-600 shadow-sm dark:bg-indigo-900/20 dark:text-indigo-400'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800',
                )}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="pb-20 pt-4 lg:ml-56 lg:pb-4">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatePresence mode="wait">
            <Outlet />
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[5] lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}
    </div>
  )
}
