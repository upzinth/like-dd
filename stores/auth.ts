import { defineStore } from 'pinia'

interface User {
  id: number
  username: string
  email: string
  points: number
  is_vip: boolean
  hits_today: number
  email_verified: boolean
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: null,
    isAuthenticated: false
  }),

  getters: {
    getUser: (state) => state.user,
    getToken: (state) => state.token,
    isLoggedIn: (state) => state.isAuthenticated
  },

  actions: {
    setAuth(user: User, token: string) {
      this.user = user
      this.token = token
      this.isAuthenticated = true
      
      // Save to localStorage and cookie
      if (process.client) {
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        // Set cookie for server-side auth check
        document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}`
      }
    },

    logout() {
      this.user = null
      this.token = null
      this.isAuthenticated = false
      
      if (process.client) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        // Clear cookie
        document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
      }
    },

    updatePoints(points: number) {
      if (this.user) {
        this.user.points = points
        if (process.client) {
          localStorage.setItem('user', JSON.stringify(this.user))
        }
      }
    },

    setEmailVerified(verified: boolean) {
      if (this.user) {
        this.user.email_verified = verified
        if (process.client) {
          localStorage.setItem('user', JSON.stringify(this.user))
        }
      }
    },

    incrementHits() {
      if (this.user) {
        this.user.hits_today++
        if (process.client) {
          localStorage.setItem('user', JSON.stringify(this.user))
        }
      }
    },

    // Initialize from localStorage on app load
    initAuth() {
      if (process.client) {
        const token = localStorage.getItem('token')
        const userStr = localStorage.getItem('user')
        
        if (token && userStr) {
          try {
            this.user = JSON.parse(userStr)
            this.token = token
            this.isAuthenticated = true
          } catch {
            this.logout()
          }
        }
      }
    }
  }
})
