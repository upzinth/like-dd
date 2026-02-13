import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore()
  
  // Initialize auth state
  if (import.meta.client) {
    authStore.initAuth()
  }
  
  // Check if user is logged in
  if (!authStore.isAuthenticated) {
    return navigateTo('/login')
  }
  
  // For now, any authenticated user can access admin
  // In production, check for admin role: if (!authStore.user?.is_admin)
  // You can add role checking here when the user object has is_admin field
})
