import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useAuth } from '@/hooks/useAuth'

// Layouts (eagerly loaded)
import AuthLayout from '@/components/layout/AuthLayout'
import RootLayout from '@/components/layout/RootLayout'
import AdminLayout from '@/components/layout/AdminLayout'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import AdminRoute from '@/components/layout/AdminRoute'

// Lazy-loaded pages
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'))
const ResourceListPage = lazy(() => import('@/pages/resources/ResourceListPage'))
const ResourceDetailPage = lazy(() => import('@/pages/resources/ResourceDetailPage'))
const MyBookingsPage = lazy(() => import('@/pages/bookings/MyBookingsPage'))
const BookingDetailPage = lazy(() => import('@/pages/bookings/BookingDetailPage'))
const MyWaitlistsPage = lazy(() => import('@/pages/waitlists/MyWaitlistsPage'))
const NotificationsPage = lazy(() => import('@/pages/notifications/NotificationsPage'))
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const ResourceManagePage = lazy(() => import('@/pages/admin/ResourceManagePage'))
const ScheduleManagePage = lazy(() => import('@/pages/admin/ScheduleManagePage'))
const NotFoundPage = lazy(() => import('@/pages/error/NotFoundPage'))
const ForbiddenPage = lazy(() => import('@/pages/error/ForbiddenPage'))

function PageLoader() {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        <p className="text-sm text-gray-400">加载中...</p>
      </div>
    </div>
  )
}

export default function App() {
  const { initialize } = useAuth()

  useEffect(() => {
    initialize()
  }, [])

  return (
    <>
      <Toaster position="top-right" richColors closeButton theme="system" />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Protected User Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<RootLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/resources" element={<ResourceListPage />} />
              <Route path="/resources/:id" element={<ResourceDetailPage />} />
              <Route path="/bookings" element={<MyBookingsPage />} />
              <Route path="/bookings/:id" element={<BookingDetailPage />} />
              <Route path="/waitlists" element={<MyWaitlistsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/resources" element={<ResourceManagePage />} />
              <Route path="/admin/schedules" element={<ScheduleManagePage />} />
            </Route>
          </Route>

          {/* Error Pages */}
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  )
}
