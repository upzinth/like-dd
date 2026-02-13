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
        'w-64 bg-gradient-to-b from-gray-900 to-gray-800 border-r border-gray-700 fixed h-full overflow-y-auto z-40 transition-transform duration-300',
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
    >
      <!-- Logo -->
      <div class="p-6 border-b border-gray-700">
        <NuxtLink to="/admin" class="flex items-center gap-3" @click="closeSidebar">
          <div class="w-10 h-10 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl flex items-center justify-center">
            <span class="text-xl">⚙️</span>
          </div>
          <span class="text-xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
            Admin Panel
          </span>
        </NuxtLink>
      </div>

      <!-- Admin Info -->
      <div class="p-4 border-b border-gray-700">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center">
            <span class="text-lg">{{ userInitial }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-medium truncate">{{ authStore.user?.username || 'Admin' }}</p>
            <p class="text-sm text-red-400">
              <span>🛡️</span> Administrator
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
            isActive(item.path) ? 'sidebar-link-active !bg-red-500/20 !border-red-500/50' : ''
          ]"
          @click="closeSidebar"
        >
          <span class="text-lg">{{ item.icon }}</span>
          <span>{{ item.name }}</span>
        </NuxtLink>
      </nav>

      <!-- Back to Main Site -->
      <div class="p-4 mt-4">
        <NuxtLink 
          to="/" 
          class="block bg-gray-700/50 border border-gray-600 rounded-2xl p-4 text-center hover:bg-gray-700 transition-colors"
          @click="closeSidebar"
        >
          <p class="text-sm text-gray-400">🏠 Back to</p>
          <p class="text-lg font-bold text-white">Main Site</p>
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
    <main class="flex-1 lg:ml-64 w-full bg-gray-950">
      <!-- Top Bar -->
      <header class="bg-gray-900/80 backdrop-blur-sm border-b border-gray-800 px-4 lg:px-6 py-4 sticky top-0 z-10">
        <div class="flex items-center justify-between">
          <h1 class="text-lg lg:text-xl font-semibold ml-12 lg:ml-0">
            <span class="text-red-400">Admin:</span> {{ pageTitle }}
          </h1>
          <div class="flex items-center gap-2 lg:gap-4">
            <div class="badge bg-red-500/20 text-red-400 border border-red-500/30">
              🛡️ Admin Mode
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
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

const isSidebarOpen = ref(false)

const menuItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
  { name: 'Users', path: '/admin/users', icon: '👥' },
  { name: 'Exchanges', path: '/admin/exchanges', icon: '🔄' },
  { name: 'Finance', path: '/admin/finance', icon: '�' },
  { name: 'Logs & Reports', path: '/admin/logs', icon: '📋' },
  { name: 'Support', path: '/admin/support', icon: '🎫' },
  { name: 'Settings', path: '/admin/settings', icon: '⚙️' },
]

const userInitial = computed(() => {
  return authStore.user?.username?.charAt(0).toUpperCase() || 'A'
})

const pageTitle = computed(() => {
  const current = menuItems.find(item => item.path === route.path)
  return current?.name || 'Admin Panel'
})

const isActive = (path: string) => {
  if (path === '/admin/dashboard') return route.path === '/admin' || route.path === '/admin/dashboard'
  return route.path.startsWith(path)
}

const closeSidebar = () => {
  isSidebarOpen.value = false
}

const handleLogout = async () => {
  authStore.logout()
  await router.push('/login')
}

// Close sidebar on route change (for mobile)
watch(() => route.path, () => {
  isSidebarOpen.value = false
})
</script>
