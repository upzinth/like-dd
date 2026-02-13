<template>
  <NuxtLayout name="dashboard">
    <div class="space-y-6">
      <!-- Header -->
      <div class="card bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/30">
        <div class="text-center">
          <h2 class="text-xl sm:text-2xl font-bold mb-2">🎁 หา Points ฟรี</h2>
          <p class="text-gray-400 text-sm sm:text-base">คลิกลิงก์ของผู้ใช้คนอื่นเพื่อรับ points</p>
          <div class="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <div class="bg-gray-800/50 rounded-xl px-4 py-2 w-full sm:w-auto">
              <span class="text-yellow-400 font-bold text-lg sm:text-xl">{{ authStore.user?.points?.toLocaleString() || 0 }}</span>
              <span class="text-gray-400 text-sm ml-1">points</span>
            </div>
            <div class="bg-gray-800/50 rounded-xl px-4 py-2 w-full sm:w-auto">
              <span class="text-green-400 font-bold text-lg sm:text-xl">{{ todayHits }}</span>
              <span class="text-gray-400 text-sm ml-1">คลิกวันนี้</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Users Banner -->
      <NuxtLink 
        to="/free-points/top-users" 
        class="block card bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border-yellow-500/30 hover:scale-[1.01] transition-transform"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="text-2xl sm:text-3xl">🏆</span>
            <div>
              <p class="font-semibold text-sm sm:text-base">View Top 30 and Rewards</p>
              <p class="text-xs sm:text-sm text-gray-400">ดูอันดับและรางวัลประจำวัน</p>
            </div>
          </div>
          <span class="text-xl sm:text-2xl">→</span>
        </div>
      </NuxtLink>

      <!-- Available Sites -->
      <div class="card">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <h3 class="text-base sm:text-lg font-semibold">Sites พร้อมให้คลิก</h3>
          <button @click="fetchAvailableSites" class="btn-secondary text-sm w-full sm:w-auto">
            🔄 รีเฟรช
          </button>
        </div>

        <div v-if="isLoading" class="text-center py-8 text-gray-400">
          <p>กำลังโหลด...</p>
        </div>

        <div v-else-if="availableSites.length === 0" class="text-center py-8 text-gray-400">
          <p class="text-base sm:text-lg mb-2">ไม่มี sites พร้อมให้คลิกในขณะนี้</p>
          <p class="text-sm">ลองอีกครั้งในภายหลัง</p>
        </div>

        <div v-else class="space-y-3">
          <div 
            v-for="site in availableSites" 
            :key="site.id"
            class="bg-gray-800/50 rounded-xl p-3 sm:p-4"
          >
            <!-- Mobile Layout -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 sm:w-12 sm:h-12 bg-gray-700 rounded-xl flex items-center justify-center text-xl sm:text-2xl shrink-0">
                  {{ site.type_icon }}
                </div>
                <div class="min-w-0 flex-1">
                  <p class="font-medium text-sm sm:text-base truncate">{{ site.title || site.type_name }}</p>
                  <p class="text-xs sm:text-sm text-gray-400 truncate">{{ site.url }}</p>
                </div>
              </div>
              <div class="flex items-center gap-3 w-full sm:w-auto">
                <span class="badge badge-success text-xs sm:text-sm">+{{ site.cpc }} pts</span>
                <button 
                  @click="openSite(site)"
                  class="btn-primary text-sm flex-1 sm:flex-none"
                  :disabled="clickingId === site.id"
                >
                  <span v-if="clickingId === site.id">รอ...</span>
                  <span v-else>🔗 เปิดลิงก์</span>
                </button>
              </div>
            </div>
          </div>
        </div>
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
}

const availableSites = ref<Site[]>([])
const isLoading = ref(true)
const clickingId = ref<number | null>(null)
const todayHits = ref(0)

const fetchAvailableSites = async () => {
  isLoading.value = true
  try {
    const data = await $fetch('/api/points/available', {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    availableSites.value = data.sites || []
  } catch (e) {
    console.error('Failed to fetch sites:', e)
  } finally {
    isLoading.value = false
  }
}

const openSite = async (site: Site) => {
  clickingId.value = site.id
  
  // Open the link in new tab
  window.open(site.url, '_blank')
  
  // Record the click
  try {
    const result = await $fetch('/api/points/click', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: { site_id: site.id }
    })
    
    // Update points
    if (result.success) {
      authStore.updatePoints(result.new_points)
      todayHits.value = result.hits_today
      
      // Remove from list
      availableSites.value = availableSites.value.filter(s => s.id !== site.id)
    }
  } catch (e: any) {
    alert(e.data?.message || 'เกิดข้อผิดพลาด')
  } finally {
    clickingId.value = null
  }
}

onMounted(async () => {
  authStore.initAuth()
  todayHits.value = authStore.user?.hits_today || 0
  await fetchAvailableSites()
})
</script>
