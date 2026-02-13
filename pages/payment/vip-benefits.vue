<template>
  <NuxtLayout name="dashboard">
    <div class="max-w-3xl mx-auto space-y-6">
      <!-- Header -->
      <div class="card bg-gradient-to-r from-purple-600/30 to-pink-600/30 border-purple-500/50 text-center">
        <div class="text-6xl mb-4">⭐</div>
        <h2 class="text-3xl font-bold mb-2">VIP Benefits</h2>
        <p class="text-gray-300">ปลดล็อคพลังพิเศษของ VIP!</p>
        <div v-if="authStore.user?.is_vip" class="mt-4 badge badge-success text-lg px-4 py-2">
          ✓ คุณเป็น VIP อยู่แล้ว
        </div>
      </div>

      <!-- Benefits List -->
      <div class="card">
        <h3 class="text-xl font-semibold mb-6 text-center">🎁 สิทธิพิเศษ VIP</h3>
        <div class="space-y-4">
          <div v-for="benefit in benefits" :key="benefit.title" class="flex items-center gap-4 p-4 bg-gray-800/50 rounded-xl">
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-2xl">
              {{ benefit.icon }}
            </div>
            <div>
              <p class="font-semibold">{{ benefit.title }}</p>
              <p class="text-gray-400 text-sm">{{ benefit.description }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- VIP Days Selector -->
      <div v-if="!authStore.user?.is_vip" class="card text-center">
        <h3 class="text-xl font-semibold mb-6">เลือกจำนวนวัน VIP</h3>
        
        <div class="flex items-center justify-center gap-4 mb-6">
          <button 
            @click="vipDays = Math.max(1, vipDays - 1)"
            class="w-14 h-14 bg-purple-100 text-purple-900 rounded-full text-2xl font-bold hover:bg-purple-200"
          >
            -
          </button>
          <div class="w-24 h-24 bg-gradient-to-bl from-purple-700 to-pink-500 rounded-full flex items-center justify-center">
            <span class="text-3xl font-bold text-white">{{ vipDays }}</span>
          </div>
          <button 
            @click="vipDays++"
            class="w-14 h-14 bg-purple-100 text-purple-900 rounded-full text-2xl font-bold hover:bg-purple-200"
          >
            +
          </button>
        </div>

        <p class="text-gray-400 mb-6">
          ราคา: <span class="text-yellow-400 font-bold text-2xl">{{ vipDays * 100 }}</span> points
        </p>

        <button 
          @click="purchaseVip"
          class="btn-primary w-full text-xl"
          :disabled="isLoading || (authStore.user?.points || 0) < vipDays * 100"
        >
          <span v-if="isLoading">กำลังดำเนินการ...</span>
          <span v-else-if="(authStore.user?.points || 0) < vipDays * 100">Points ไม่เพียงพอ</span>
          <span v-else>GO VIP!</span>
        </button>
      </div>

      <!-- Already VIP -->
      <div v-else class="card text-center">
        <p class="text-lg">คุณเป็น VIP อยู่แล้ว! เพลิดเพลินกับสิทธิพิเศษของคุณ 🎉</p>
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

const benefits = [
  { icon: '📈', title: '+20% Bonus Points', description: 'รับ points เพิ่ม 20% จากทุกการคลิก' },
  { icon: '⚡', title: 'Priority Queue', description: 'Sites ของคุณจะแสดงก่อนผู้ใช้ทั่วไป' },
  { icon: '🚫', title: 'No Daily Limit', description: 'ไม่จำกัดการคลิกต่อวัน' },
  { icon: '🏆', title: 'VIP Badge', description: 'แสดง badge VIP บน leaderboard' },
  { icon: '💎', title: 'Exclusive Features', description: 'เข้าถึงฟีเจอร์พิเศษสำหรับ VIP' }
]

const vipDays = ref(7)
const isLoading = ref(false)

const purchaseVip = async () => {
  isLoading.value = true
  try {
    const result = await $fetch('/api/payment/vip', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: { days: vipDays.value }
    })
    
    if (result.success) {
      authStore.updatePoints(result.new_points)
      alert('🎉 ยินดีด้วย! คุณเป็น VIP แล้ว!')
      window.location.reload()
    }
  } catch (e: any) {
    alert(e.data?.message || 'เกิดข้อผิดพลาด')
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  authStore.initAuth()
})
</script>
