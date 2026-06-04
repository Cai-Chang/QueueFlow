import { useAuthStore } from '@/stores/authStore'

export function useAuth() {
  const { user, token, isAuthenticated, isAdmin, isLoading, login, register, logout, fetchUser, initialize } =
    useAuthStore()

  return {
    user,
    token,
    isAuthenticated,
    isAdmin,
    isLoading,
    login,
    register,
    logout,
    fetchUser,
    initialize,
  }
}
