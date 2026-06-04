import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Sidebar from './Sidebar'
import Header from './Header'
import MobileNav from './MobileNav'

export default function RootLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="mesh-bg min-h-screen">
      <Sidebar />
      <Header onMenuClick={() => setMobileOpen(!mobileOpen)} />

      {/* 主内容 */}
      <main className="pb-20 pt-4 transition-all duration-300 lg:ml-64 lg:pb-4">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <AnimatePresence mode="wait">
            <Outlet />
          </AnimatePresence>
        </div>
      </main>

      <MobileNav />

      {/* 移动端菜单 */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}
    </div>
  )
}
