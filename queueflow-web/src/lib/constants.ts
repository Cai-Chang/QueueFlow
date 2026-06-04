export const API_BASE = '/api'

export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  HOME: '/',
  RESOURCES: '/resources',
  RESOURCE_DETAIL: '/resources/:id',
  BOOKINGS: '/bookings',
  BOOKING_DETAIL: '/bookings/:id',
  WAITLISTS: '/waitlists',
  NOTIFICATIONS: '/notifications',
  ADMIN: '/admin',
  ADMIN_RESOURCES: '/admin/resources',
  ADMIN_SCHEDULES: '/admin/schedules',
  FORBIDDEN: '/403',
} as const

export const RESOURCE_TYPES = [
  { value: 'DOCTOR', label: '医生' },
  { value: 'WINDOW', label: '窗口' },
  { value: 'ROOM', label: '房间' },
  { value: 'COURSE', label: '课程' },
] as const

export const BOOKING_STATUS_MAP: Record<string, { label: string; color: string }> = {
  BOOKED: { label: '已预约', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  CANCELLED: { label: '已取消', color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' },
  COMPLETED: { label: '已完成', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
}

export const WAITLIST_STATUS_MAP: Record<string, { label: string; color: string }> = {
  WAITING: { label: '等待中', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  PROMOTED: { label: '已升级', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  CANCELLED: { label: '已取消', color: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' },
  EXPIRED: { label: '已过期', color: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500' },
}

export const NOTIFICATION_TYPE_MAP: Record<string, { label: string; icon: string }> = {
  BOOKING_CREATED: { label: '预约创建', icon: '📋' },
  BOOKING_CANCELLED: { label: '预约取消', icon: '❌' },
  WAITLIST_JOINED: { label: '加入排队', icon: '🎫' },
  WAITLIST_PROMOTED: { label: '排队升级', icon: '🎉' },
}
