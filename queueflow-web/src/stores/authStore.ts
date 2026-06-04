import { create } from 'zustand'
import { authApi } from '@/api/auth'
import { userApi } from '@/api/users'
import { ApiError } from '@/api/client'
import type { UserInfo } from '@/types/models'
import type { LoginRequest, RegisterRequest } from '@/types/api'

interface AuthState {
  token: string | null
  user: UserInfo | null
  isAuthenticated: boolean
  isAdmin: boolean
  isLoading: boolean

  login: (data: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
  fetchUser: () => Promise<void>
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  isAdmin: false,
  isLoading: true,

  login: async (data) => {
    const res = await authApi.login(data)
    const token = res.token
    localStorage.setItem('queueflow-token', token)
    set({ token, isAuthenticated: true })

    // 获取用户信息
    try {
      const user = await userApi.me()
      const isAdmin = user.roles?.includes('ADMIN') ?? false
      localStorage.setItem('queueflow-user', JSON.stringify(user))
      set({ user, isAdmin })
    } catch {
      // 如果获取用户信息失败，用登录返回的角色
      const isAdmin = res.roles?.includes('ADMIN') ?? false
      set({ isAdmin })
    }
  },

  register: async (data) => {
    await authApi.register(data)
  },

  logout: () => {
    localStorage.removeItem('queueflow-token')
    localStorage.removeItem('queueflow-user')
    set({ token: null, user: null, isAuthenticated: false, isAdmin: false })
  },

  fetchUser: async () => {
    try {
      const user = await userApi.me()
      const isAdmin = user.roles?.includes('ADMIN') ?? false
      localStorage.setItem('queueflow-user', JSON.stringify(user))
      set({ user, isAdmin })
    } catch (err) {
      if (err instanceof ApiError && err.code === 40100) {
        get().logout()
      }
    }
  },

  initialize: async () => {
    const token = localStorage.getItem('queueflow-token')
    if (!token) {
      set({ isLoading: false })
      return
    }

    // 简单检查 JWT 是否过期 (解析 exp 字段)
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        get().logout()
        set({ isLoading: false })
        return
      }
    } catch {
      get().logout()
      set({ isLoading: false })
      return
    }

    set({ token, isAuthenticated: true })

    // 尝试从缓存恢复用户信息
    const cachedUser = localStorage.getItem('queueflow-user')
    if (cachedUser) {
      try {
        const user = JSON.parse(cachedUser) as UserInfo
        const isAdmin = user.roles?.includes('ADMIN') ?? false
        set({ user, isAdmin, isLoading: false })
      } catch {
        set({ isLoading: false })
      }
      return
    }

    // 从服务器获取用户信息
    try {
      const user = await userApi.me()
      const isAdmin = user.roles?.includes('ADMIN') ?? false
      localStorage.setItem('queueflow-user', JSON.stringify(user))
      set({ user, isAdmin, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },
}))
