<template>
  <NuxtLayout name="dashboard">
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-lg sm:text-xl font-semibold">Sites ของคุณ</h2>
          <p class="text-gray-400 text-sm">จัดการลิงก์ social media ที่คุณต้องการรับ likes</p>
        </div>
        <NuxtLink to="/sites/add" class="btn-primary w-full sm:w-auto text-center">
          ➕ เพิ่ม Site
        </NuxtLink>
      </div>

      <!-- Search -->
      <div class="card">
        <input 
          v-model="searchQuery"
          type="text" 
          class="input-field"
          placeholder="🔍 ค้นหา site..."
        />
      </div>

      <!-- Empty State -->
      <div v-if="filteredSites.length === 0" class="card text-center py-12">
        <p class="text-lg mb-2 text-gray-400">ยังไม่มี sites</p>
        <NuxtLink to="/sites/add" class="text-purple-400 hover:underline">
          เพิ่ม site แรกของคุณ
        </NuxtLink>
      </div>

      <!-- Mobile Cards View -->
      <div v-else class="lg:hidden space-y-4">
        <div 
          v-for="site in filteredSites" 
          :key="site.id"
          class="card"
        >
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-2">
              <span class="text-2xl">{{ site.type_icon }}</span>
              <div>
                <a :href="site.url" target="_blank" class="text-purple-400 hover:underline font-medium block">
                  {{ site.title || 'Untitled' }}
                </a>
                <span class="text-xs text-gray-400">{{ site.type_name }}</span>
              </div>
            </div>
            <button 
              @click="toggleActive(site)"
              :class="site.is_active ? 'badge-success' : 'bg-gray-500/20 text-gray-400'"
              class="badge text-xs"
            >
              {{ site.is_active ? '✓ Active' : 'Paused' }}
            </button>
          </div>
          
          <div class="flex items-center justify-between text-sm">
            <div class="flex gap-4">
              <div>
                <span class="text-gray-400">Clicks: </span>
                <span class="font-medium">{{ site.total_clicks }}</span>
              </div>
              <div>
                <span class="text-gray-400">PPL: </span>
                <span class="badge badge-purple text-xs">{{ site.cpc }} pts</span>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <button @click="editSite(site)" class="text-blue-400 hover:text-blue-300 text-lg">
                ✏️
              </button>
              <button @click="deleteSite(site)" class="text-red-400 hover:text-red-300 text-lg">
                🗑️
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Desktop Table View -->
      <div v-if="filteredSites.length > 0" class="card overflow-hidden p-0 hidden lg:block">
        <table class="w-full">
          <thead class="table-header">
            <tr>
              <th class="px-6 py-4 text-left">Type</th>
              <th class="px-6 py-4 text-left">Title</th>
              <th class="px-6 py-4 text-center">Total Clicks</th>
              <th class="px-6 py-4 text-center">PPL</th>
              <th class="px-6 py-4 text-center">Active</th>
              <th class="px-6 py-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="site in filteredSites" 
              :key="site.id"
              class="table-row"
            >
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <span class="text-xl">{{ site.type_icon }}</span>
                  <span class="text-sm text-gray-400">{{ site.type_name }}</span>
                </div>
              </td>
              <td class="px-6 py-4">
                <a :href="site.url" target="_blank" class="text-purple-400 hover:underline">
                  {{ site.title || site.url }}
                </a>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="font-medium">{{ site.total_clicks }}</span>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="badge badge-purple">{{ site.cpc }} pts</span>
              </td>
              <td class="px-6 py-4 text-center">
                <button 
                  @click="toggleActive(site)"
                  :class="site.is_active ? 'badge-success' : 'bg-gray-500/20 text-gray-400'"
                  class="badge cursor-pointer"
                >
                  {{ site.is_active ? '✓ Active' : 'Paused' }}
                </button>
              </td>
              <td class="px-6 py-4 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="editSite(site)" class="text-blue-400 hover:text-blue-300">
                    ✏️
                  </button>
                  <button @click="deleteSite(site)" class="text-red-400 hover:text-red-300">
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layout: false,
  middleware: 'auth'
})

const authStore = useAuthStore()

interface Site {
  id: number
  url: string
  title: string
  type_name: string
  type_icon: string
  cpc: number
  total_clicks: number
  is_active: boolean
}

const sites = ref<Site[]>([])
const searchQuery = ref('')

const filteredSites = computed(() => {
  if (!searchQuery.value) return sites.value
  const query = searchQuery.value.toLowerCase()
  return sites.value.filter(s => 
    s.title?.toLowerCase().includes(query) || 
    s.url.toLowerCase().includes(query) ||
    s.type_name.toLowerCase().includes(query)
  )
})

const fetchSites = async () => {
  try {
    const data = await $fetch('/api/sites', {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    sites.value = data.sites || []
  } catch (e) {
    console.error('Failed to fetch sites:', e)
  }
}

const toggleActive = async (site: Site) => {
  try {
    await $fetch(`/api/sites/${site.id}/toggle`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    site.is_active = !site.is_active
  } catch (e) {
    console.error('Failed to toggle site:', e)
  }
}

const editSite = (site: Site) => {
  navigateTo(`/sites/edit/${site.id}`)
}

const deleteSite = async (site: Site) => {
  if (!confirm('คุณต้องการลบ site นี้?')) return
  
  try {
    await $fetch(`/api/sites/${site.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    sites.value = sites.value.filter(s => s.id !== site.id)
  } catch (e) {
    console.error('Failed to delete site:', e)
  }
}

onMounted(() => {
  authStore.initAuth()
  fetchSites()
})
</script>
