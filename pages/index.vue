<template>
  <NuxtLayout name="dashboard">
    <div class="space-y-6">
      <!-- Welcome Banner -->
      <div class="card bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/30">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-xl sm:text-2xl font-bold">ยินดีต้อนรับ, {{ authStore.user?.username }}! 👋</h2>
            <p class="text-gray-400 mt-1 text-sm sm:text-base">เริ่มหา likes ฟรีวันนี้เลย</p>
          </div>
          <NuxtLink to="/free-points" class="btn-primary w-full sm:w-auto text-center">
            🎁 รับ Points ฟรี
          </NuxtLink>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">💰</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Points ของคุณ</p>
              <p class="text-2xl font-bold text-yellow-400">{{ stats.points.toLocaleString() }}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">📈</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">คลิกวันนี้</p>
              <p class="text-2xl font-bold text-green-400">{{ stats.hitsToday }}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🌐</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Sites ของคุณ</p>
              <p class="text-2xl font-bold text-blue-400">{{ stats.sitesCount }}</p>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">👆</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Total Clicks ได้รับ</p>
              <p class="text-2xl font-bold text-purple-400">{{ stats.totalClicks.toLocaleString() }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <NuxtLink to="/free-points" class="card hover:border-purple-500/50 transition-colors group">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <span class="text-3xl">🎁</span>
            </div>
            <div>
              <h3 class="font-semibold text-lg">หา Points ฟรี</h3>
              <p class="text-gray-400 text-sm">คลิกเพื่อรับ points จากผู้ใช้คนอื่น</p>
            </div>
          </div>
        </NuxtLink>

        <NuxtLink to="/sites/add" class="card hover:border-purple-500/50 transition-colors group">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <span class="text-3xl">➕</span>
            </div>
            <div>
              <h3 class="font-semibold text-lg">เพิ่ม Site</h3>
              <p class="text-gray-400 text-sm">เพิ่มลิงก์ social media ของคุณ</p>
            </div>
          </div>
        </NuxtLink>

        <NuxtLink to="/free-points/top-users" class="card hover:border-purple-500/50 transition-colors group">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <span class="text-3xl">🏆</span>
            </div>
            <div>
              <h3 class="font-semibold text-lg">อันดับวันนี้</h3>
              <p class="text-gray-400 text-sm">ดู Top 30 และรางวัล</p>
            </div>
          </div>
        </NuxtLink>
      </div>

      <!-- Recent Activity -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">📊 กิจกรรมล่าสุด</h3>
        <div v-if="recentTransactions.length === 0" class="text-center py-8 text-gray-400">
          <p>ยังไม่มีกิจกรรม</p>
          <NuxtLink to="/free-points" class="text-purple-400 hover:underline">เริ่มหา points เลย!</NuxtLink>
        </div>
        <div v-else class="space-y-3">
          <div 
            v-for="tx in recentTransactions" 
            :key="tx.id"
            class="flex items-center justify-between py-3 border-b border-gray-700 last:border-0"
          >
            <div class="flex items-center gap-3">
              <span class="text-xl">{{ tx.type === 'earn' ? '📈' : '📉' }}</span>
              <div>
                <p class="font-medium">{{ tx.description }}</p>
                <p class="text-sm text-gray-400">{{ formatDate(tx.created_at) }}</p>
              </div>
            </div>
            <span :class="tx.amount > 0 ? 'text-green-400' : 'text-red-400'" class="font-bold">
              {{ tx.amount > 0 ? '+' : '' }}{{ tx.amount }} pts
            </span>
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

interface Transaction {
  id: number
  amount: number
  type: string
  description: string
  created_at: string
}

const stats = ref({
  points: 0,
  hitsToday: 0,
  sitesCount: 0,
  totalClicks: 0
})

const recentTransactions = ref<Transaction[]>([])

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(async () => {
  authStore.initAuth()
  
  if (authStore.user) {
    stats.value.points = authStore.user.points
    stats.value.hitsToday = authStore.user.hits_today
  }

  // Fetch additional stats
  try {
    const [statsData, txData] = await Promise.all([
      $fetch('/api/users/stats', {
        headers: { Authorization: `Bearer ${authStore.token}` }
      }),
      $fetch('/api/users/transactions', {
        headers: { Authorization: `Bearer ${authStore.token}` }
      })
    ])
    
    stats.value = { ...stats.value, ...statsData }
    recentTransactions.value = txData.transactions || []
  } catch (e) {
    // Use default values if API fails
  }
})
</script>
