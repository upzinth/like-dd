<template>
  <div class="flex min-h-screen">
    <!-- Mobile Menu Button -->
    <button 
      @click="isSidebarOpen = !isSidebarOpen"
      class="lg:hidden fixed top-4 left-4 z-50 bg-gray-800 p-2 rounded-lg border border-gray-700"
    >
      <span v-if="!isSidebarOpen" class="text-xl">☰</span>
      <span v-else class="text-xl">✕</span>
    </button>

    <!-- Overlay for mobile -->
    <div 
      v-if="isSidebarOpen" 
      @click="isSidebarOpen = false"
      class="lg:hidden fixed inset-0 bg-black/50 z-30"
    ></div>

    <!-- Sidebar -->
    <aside 
      :class="[
        'w-64 bg-gray-800/95 backdrop-blur-sm border-r border-gray-700 fixed h-full overflow-y-auto z-40 transition-transform duration-300',
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
    >
      <!-- Logo -->
      <div class="p-6 border-b border-gray-700">
        <NuxtLink to="/" class="flex items-center gap-3" @click="closeSidebar">
          <div class="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <span class="text-xl">👑</span>
          </div>
          <span class="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Like-DD
          </span>
        </NuxtLink>
      </div>

      <!-- User Info -->
      <div class="p-4 border-b border-gray-700">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
            <span class="text-lg">{{ userInitial }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-medium truncate">{{ authStore.user?.username }}</p>
            <p class="text-sm text-gray-400">
              <span class="text-yellow-400">💰</span> 
              {{ authStore.user?.points?.toLocaleString() || 0 }} pts
            </p>
          </div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="p-4 space-y-1">
        <NuxtLink 
          v-for="item in menuItems" 
          :key="item.path"
          :to="item.path"
          :class="[
            'sidebar-link',
            isActive(item.path) ? 'sidebar-link-active' : ''
          ]"
          @click="closeSidebar"
        >
          <span class="text-lg">{{ item.icon }}</span>
          <span>{{ item.name }}</span>
        </NuxtLink>
      </nav>

      <!-- VIP Banner -->
      <div class="p-4 mt-4">
        <NuxtLink 
          to="/payment/vip-benefits" 
          class="block bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl p-4 text-center hover:scale-105 transition-transform"
          @click="closeSidebar"
        >
          <p class="text-sm text-gray-400">Upgrade to</p>
          <p class="text-lg font-bold text-purple-400">⭐ VIP</p>
          <p class="text-xs text-gray-500 mt-1">Get +20% bonus points</p>
        </NuxtLink>
      </div>

      <!-- Logout -->
      <div class="p-4 border-t border-gray-700 mt-auto">
        <button @click="handleLogout" class="sidebar-link w-full text-red-400 hover:text-red-300">
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 lg:ml-64 w-full">
      <!-- Top Bar -->
      <header class="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 px-4 lg:px-6 py-4 sticky top-0 z-10">
        <div class="flex items-center justify-between">
          <!-- Page Title - hidden on mobile to make room for menu button -->
          <h1 class="text-lg lg:text-xl font-semibold ml-12 lg:ml-0">{{ pageTitle }}</h1>
          <div class="flex items-center gap-2 lg:gap-4">
            <!-- Points Display -->
            <div class="bg-gray-700/50 rounded-full px-3 lg:px-4 py-2 flex items-center gap-1 lg:gap-2">
              <span class="text-yellow-400">💰</span>
              <span class="font-medium text-sm lg:text-base">{{ authStore.user?.points?.toLocaleString() || 0 }}</span>
              <span class="text-gray-400 text-xs lg:text-sm hidden sm:inline">points</span>
            </div>
            <!-- VIP Badge -->
            <div v-if="authStore.user?.is_vip" class="badge badge-purple text-xs lg:text-sm">
              ⭐ VIP
            </div>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <div class="p-4 lg:p-6">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

const isSidebarOpen = ref(false)

const menuItems = [
  { name: 'Dashboard', path: '/', icon: '🏠' },
  { name: 'Free Points', path: '/free-points', icon: '🎁' },
  { name: 'My Sites', path: '/sites/list', icon: '📋' },
  { name: 'Add Site', path: '/sites/add', icon: '➕' },
  { name: 'Top Users', path: '/free-points/top-users', icon: '🏆' },
  { name: 'Buy Points', path: '/payment/buy-points', icon: '💳' },
  { name: 'VIP Benefits', path: '/payment/vip-benefits', icon: '⭐' },
]

const userInitial = computed(() => {
  return authStore.user?.username?.charAt(0).toUpperCase() || '?'
})

const pageTitle = computed(() => {
  const current = menuItems.find(item => item.path === route.path)
  return current?.name || 'Like-DD'
})

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const closeSidebar = () => {
  isSidebarOpen.value = false
}

const handleLogout = async () => {
  try {
    authStore.logout()
    await navigateTo('/login')
  } catch (error) {
    console.error('Logout error:', error)
    // Force redirect even if there's an error
    window.location.href = '/login'
  }
}

// Close sidebar on route change (for mobile)
watch(() => route.path, () => {
  isSidebarOpen.value = false
})
</script>
