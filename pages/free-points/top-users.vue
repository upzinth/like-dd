<template>
  <NuxtLayout name="dashboard">
    <div class="space-y-6">
      <!-- Header -->
      <div class="card bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border-yellow-500/30 text-center">
        <h2 class="text-2xl font-bold mb-2">🏆 Top 30 Users Today</h2>
        <p class="text-gray-400">ผู้ใช้ที่คลิกมากที่สุดในวันนี้จะได้รับ bonus points!</p>
      </div>

      <!-- Rewards Table -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">🎁 รางวัลประจำวัน</h3>
        <div class="grid grid-cols-3 md:grid-cols-6 gap-4 text-center">
          <div class="bg-yellow-500/20 rounded-xl p-3">
            <p class="text-2xl">🥇</p>
            <p class="font-bold text-yellow-400">500 pts</p>
            <p class="text-xs text-gray-400">อันดับ 1</p>
          </div>
          <div class="bg-gray-400/20 rounded-xl p-3">
            <p class="text-2xl">🥈</p>
            <p class="font-bold text-gray-300">300 pts</p>
            <p class="text-xs text-gray-400">อันดับ 2</p>
          </div>
          <div class="bg-orange-500/20 rounded-xl p-3">
            <p class="text-2xl">🥉</p>
            <p class="font-bold text-orange-400">200 pts</p>
            <p class="text-xs text-gray-400">อันดับ 3</p>
          </div>
          <div class="bg-purple-500/20 rounded-xl p-3">
            <p class="text-lg">4-10</p>
            <p class="font-bold text-purple-400">100 pts</p>
          </div>
          <div class="bg-blue-500/20 rounded-xl p-3">
            <p class="text-lg">11-20</p>
            <p class="font-bold text-blue-400">50 pts</p>
          </div>
          <div class="bg-green-500/20 rounded-xl p-3">
            <p class="text-lg">21-30</p>
            <p class="font-bold text-green-400">25 pts</p>
          </div>
        </div>
      </div>

      <!-- Leaderboard -->
      <div class="card overflow-hidden p-0">
        <table class="w-full">
          <thead class="table-header">
            <tr>
              <th class="px-6 py-4 text-left">อันดับ</th>
              <th class="px-6 py-4 text-left">User</th>
              <th class="px-6 py-4 text-center">Hits Today</th>
              <th class="px-6 py-4 text-center">Potential Reward</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="topUsers.length === 0">
              <td colspan="4" class="px-6 py-8 text-center text-gray-400">
                ยังไม่มีข้อมูลในวันนี้
              </td>
            </tr>
            <tr 
              v-for="(user, index) in topUsers" 
              :key="user.id"
              :class="[
                'table-row',
                user.id === currentUserId ? 'bg-purple-500/10' : ''
              ]"
            >
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <span v-if="index === 0" class="text-2xl">🥇</span>
                  <span v-else-if="index === 1" class="text-2xl">🥈</span>
                  <span v-else-if="index === 2" class="text-2xl">🥉</span>
                  <span v-else class="text-gray-400 font-medium">{{ index + 1 }}.</span>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <span class="font-medium">{{ user.username }}</span>
                  <span v-if="user.is_vip" class="badge badge-purple text-xs">⭐ VIP</span>
                  <span v-if="user.id === currentUserId" class="text-purple-400 text-sm">(คุณ)</span>
                </div>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="font-bold text-green-400">{{ user.hits_today }}</span>
              </td>
              <td class="px-6 py-4 text-center">
                <span class="badge badge-success">+{{ user.potential_reward }} pts</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Back Button -->
      <div class="text-center">
        <NuxtLink to="/free-points" class="btn-primary">
          ← กลับไปหา Points
        </NuxtLink>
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

interface TopUser {
  id: number
  username: string
  hits_today: number
  is_vip: boolean
  potential_reward: number
}

const topUsers = ref<TopUser[]>([])
const currentUserId = computed(() => authStore.user?.id)

const fetchTopUsers = async () => {
  try {
    const data = await $fetch('/api/users/top')
    topUsers.value = data.users || []
  } catch (e) {
    console.error('Failed to fetch top users:', e)
  }
}

onMounted(() => {
  authStore.initAuth()
  fetchTopUsers()
})
</script>
