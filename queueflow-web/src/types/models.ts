/** 用户信息 */
export interface UserInfo {
  id: string
  username: string
  phone: string
  email: string
  roles: string[]
  status: number
}

/** 可预约资源 */
export interface ResourceVO {
  id: string
  name: string
  type: ResourceType
  description: string
  location: string
  status: number // 1=启用, 0=禁用
}

export type ResourceType = 'DOCTOR' | 'WINDOW' | 'ROOM' | 'COURSE'

/** 资源排期 / 时间段 */
export interface ScheduleVO {
  id: string
  resourceId: string
  scheduleDate: string // yyyy-MM-dd
  startTime: string // HH:mm:ss
  endTime: string // HH:mm:ss
  capacity: number
  availableCount: number
  status: number // 1=开放, 0=关闭
}

/** 预约订单 */
export interface BookingVO {
  id: string
  bookingNo: string
  userId: string
  resourceId: string
  scheduleId: string
  status: BookingStatus
  cancelReason?: string
  bookedAt: string
  cancelledAt?: string
  resourceName?: string
  resourceType?: ResourceType
  scheduleDate?: string
  startTime?: string
  endTime?: string
}

export type BookingStatus = 'BOOKED' | 'CANCELLED' | 'COMPLETED'

/** 排队记录 */
export interface WaitlistVO {
  id: string
  userId: string
  resourceId: string
  scheduleId: string
  queueNo: number
  status: WaitlistStatus
  createdAt: string
  resourceName?: string
  scheduleDate?: string
  startTime?: string
  endTime?: string
}

export type WaitlistStatus = 'WAITING' | 'PROMOTED' | 'CANCELLED' | 'EXPIRED'

/** 通知 */
export interface NotificationVO {
  id: string
  userId: string
  type: NotificationType
  title: string
  content: string
  status: string
  createdAt: string
  sentAt?: string
}

export type NotificationType = 'BOOKING_CREATED' | 'BOOKING_CANCELLED' | 'WAITLIST_JOINED' | 'WAITLIST_PROMOTED'
