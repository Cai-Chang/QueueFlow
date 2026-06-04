/** 后端统一响应格式 */
export interface ApiResult<T = unknown> {
  code: number
  message: string
  data: T
}

/** 登录请求 */
export interface LoginRequest {
  username: string
  password: string
}

/** 登录响应 */
export interface LoginResponse {
  token: string
  username: string
  roles: string[]
}

/** 注册请求 */
export interface RegisterRequest {
  username: string
  password: string
  phone: string
  email: string
}

/** 创建预约请求 */
export interface CreateBookingRequest {
  scheduleId: string
}

/** 取消预约请求 */
export interface CancelBookingRequest {
  cancelReason: string
}

/** 加入排队请求 */
export interface JoinWaitlistRequest {
  scheduleId: string
}

/** 创建资源请求 (管理员) */
export interface CreateResourceRequest {
  name: string
  type: string
  description: string
  location: string
}

/** 更新资源请求 (管理员) */
export interface UpdateResourceRequest {
  name: string
  type: string
  description: string
  location: string
}

/** 创建排期请求 (管理员) */
export interface CreateScheduleRequest {
  resourceId: string
  date: string
  startTime: string
  endTime: string
  capacity: number
}
