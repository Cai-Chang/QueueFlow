import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldOff, Home } from 'lucide-react'

export default function ForbiddenPage() {
  return (
    <div className="mesh-bg flex min-h-screen items-center justify-center p-4">
      <motion.div
        className="glass rounded-3xl p-12 text-center shadow-glass-lg"
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20">
          <ShieldOff className="h-12 w-12 text-red-400" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">403</h1>
        <p className="mt-3 text-lg text-gray-500 dark:text-gray-400">
          权限不足
        </p>
        <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
          您没有访问此页面的权限
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-600"
        >
          <Home size={18} />
          返回首页
        </Link>
      </motion.div>
    </div>
  )
}
