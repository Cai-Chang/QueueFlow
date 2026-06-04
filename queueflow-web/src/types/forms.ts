import { z } from 'zod'

export const loginSchema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
})

export const registerSchema = z.object({
  username: z.string().min(3, '用户名至少3个字符').max(50, '用户名最多50个字符'),
  password: z.string().min(6, '密码至少6个字符').max(50, '密码最多50个字符'),
  confirmPassword: z.string(),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入正确的手机号'),
  email: z.string().email('请输入正确的邮箱'),
}).refine((data) => data.password === data.confirmPassword, {
  message: '两次密码不一致',
  path: ['confirmPassword'],
})

export const cancelBookingSchema = z.object({
  cancelReason: z.string().min(1, '请输入取消原因'),
})

export const createResourceSchema = z.object({
  name: z.string().min(1, '请输入资源名称').max(100),
  type: z.string().min(1, '请选择资源类型'),
  description: z.string().min(1, '请输入描述').max(500),
  location: z.string().min(1, '请输入位置').max(200),
})

export const createScheduleSchema = z.object({
  resourceId: z.string().min(1, '请选择资源'),
  date: z.string().min(1, '请选择日期'),
  startTime: z.string().min(1, '请输入开始时间'),
  endTime: z.string().min(1, '请输入结束时间'),
  capacity: z.number().min(1, '容量至少为1'),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
export type CancelBookingFormData = z.infer<typeof cancelBookingSchema>
export type CreateResourceFormData = z.infer<typeof createResourceSchema>
export type CreateScheduleFormData = z.infer<typeof createScheduleSchema>
