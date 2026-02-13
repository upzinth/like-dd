import { getCookie } from 'h3'

export default defineNuxtRouteMiddleware((to, from) => {
  // Skip for login and register pages
  if (to.path === '/login' || to.path === '/register') {
    return
  }

  // Check auth based on environment
  let isAuthenticated = false
  
  if (process.server) {
    // Server-side: check cookie
    const event = useRequestEvent()
    const token = event ? getCookie(event, 'token') : undefined
    isAuthenticated = !!token
  } else {
    // Client-side: check localStorage
    const token = localStorage.getItem('token')
    isAuthenticated = !!token
  }
  
  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return navigateTo('/login')
  }
})
