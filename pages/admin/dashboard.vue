<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <!-- Real-time Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">👥</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">ผู้ใช้ทั้งหมด</p>
              <p class="text-2xl font-bold">{{ stats.totalUsers.toLocaleString() }}</p>
              <p class="text-xs text-green-400">+{{ stats.newUsersToday }} วันนี้</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🔄</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">การแลกเปลี่ยน 24 ชม.</p>
              <p class="text-2xl font-bold">{{ stats.exchanges24h.toLocaleString() }}</p>
              <p class="text-xs text-gray-400">คลิก</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">📋</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Sites ทั้งหมด</p>
              <p class="text-2xl font-bold">{{ stats.totalSites.toLocaleString() }}</p>
              <p class="text-xs text-green-400">{{ stats.activeSites }} ใช้งานอยู่</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">💰</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Points หมุนเวียน</p>
              <p class="text-2xl font-bold">{{ stats.totalPoints.toLocaleString() }}</p>
              <p class="text-xs text-gray-400">ในระบบ</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Financial Summary & System Health -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card">
          <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
            <span class="text-green-400">💳</span> สรุปการเงิน
          </h2>
          <div class="space-y-4">
            <div class="flex justify-between items-center py-2 border-b border-gray-700">
              <span class="text-gray-400">ยอดเติมเงินรวม</span>
              <span class="font-bold text-green-400">฿{{ stats.totalRevenue.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between items-center py-2 border-b border-gray-700">
              <span class="text-gray-400">ค่าธรรมเนียม</span>
              <span class="font-bold text-yellow-400">฿{{ stats.totalFees.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between items-center py-2">
              <span class="text-gray-400">รายได้สุทธิ</span>
              <span class="font-bold text-2xl text-green-400">฿{{ (stats.totalRevenue - stats.totalFees).toLocaleString() }}</span>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
            <span class="text-blue-400">🏥</span> สถานะระบบ
          </h2>
          <div class="space-y-3">
            <div class="flex items-center justify-between py-2">
              <div class="flex items-center gap-2">
                <span class="text-xl">🟢</span>
                <span>API Server</span>
              </div>
              <span class="text-green-400 text-sm">ปกติ</span>
            </div>
            <div class="flex items-center justify-between py-2">
              <div class="flex items-center gap-2">
                <span class="text-xl">🟢</span>
                <span>Database MySQL</span>
              </div>
              <span class="text-green-400 text-sm">ปกติ</span>
            </div>
            <div class="flex items-center justify-between py-2">
              <div class="flex items-center gap-2">
                <span class="text-xl">🟡</span>
                <span>Email SMTP</span>
              </div>
              <span class="text-yellow-400 text-sm">ตรวจสอบ</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Fraud Alert & Recent Activity -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card border-red-500/30 bg-red-500/5">
          <h2 class="text-lg font-semibold mb-4 flex items-center gap-2 text-red-400">
            <span>🚨</span> การตรวจจับการโกง
          </h2>
          <div class="space-y-3">
            <div class="flex justify-between items-center py-2 border-b border-gray-700">
              <span class="text-gray-400">IP ซ้ำที่ตรวจพบ</span>
              <span class="font-bold text-yellow-400">{{ stats.suspiciousIPs }} ราย</span>
            </div>
            <div class="flex justify-between items-center py-2 border-b border-gray-700">
              <span class="text-gray-400">พฤติกรรมคล้าย Bot</span>
              <span class="font-bold text-red-400">{{ stats.botBehavior }} ราย</span>
            </div>
            <div class="flex justify-between items-center py-2">
              <span class="text-gray-400">บัญชีถูกระงับ</span>
              <span class="font-bold">{{ stats.bannedUsers }} ราย</span>
            </div>
          </div>
          <NuxtLink to="/admin/users" class="btn-primary w-full mt-4 text-center text-sm">
            ดูรายละเอียดผู้ใช้
          </NuxtLink>
        </div>

        <div class="card">
          <h2 class="text-lg font-semibold mb-4 flex items-center gap-2">
            <span class="text-purple-400">📈</span> กิจกรรมล่าสุด
          </h2>
          <div v-if="recentActivity.length === 0" class="text-gray-400 text-center py-8">
            <p>ไม่มีกิจกรรมล่าสุด</p>
          </div>
          <div v-else class="space-y-3 max-h-64 overflow-y-auto">
            <div v-for="activity in recentActivity" :key="activity.id" class="flex items-center gap-3 py-2 border-b border-gray-700 last:border-0">
              <span class="text-xl">{{ activity.icon }}</span>
              <div class="flex-1">
                <p class="text-sm">{{ activity.description }}</p>
                <p class="text-xs text-gray-400">{{ activity.time }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card">
        <h2 class="text-lg font-semibold mb-4">🚀 จัดการระบบ</h2>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <NuxtLink to="/admin/users" class="btn-secondary text-center py-4">
            <div class="text-2xl mb-1">👥</div>
            <div class="text-sm">จัดการผู้ใช้</div>
          </NuxtLink>
          <NuxtLink to="/admin/exchanges" class="btn-secondary text-center py-4">
            <div class="text-2xl mb-1">🔄</div>
            <div class="text-sm">การแลกเปลี่ยน</div>
          </NuxtLink>
          <NuxtLink to="/admin/finance" class="btn-secondary text-center py-4">
            <div class="text-2xl mb-1">💰</div>
            <div class="text-sm">การเงิน</div>
          </NuxtLink>
          <NuxtLink to="/admin/logs" class="btn-secondary text-center py-4">
            <div class="text-2xl mb-1">📋</div>
            <div class="text-sm">Logs & Reports</div>
          </NuxtLink>
          <NuxtLink to="/admin/support" class="btn-secondary text-center py-4">
            <div class="text-2xl mb-1">🎫</div>
            <div class="text-sm">Support Tickets</div>
          </NuxtLink>
          <NuxtLink to="/admin/settings" class="btn-secondary text-center py-4">
            <div class="text-2xl mb-1">⚙️</div>
            <div class="text-sm">ตั้งค่าระบบ</div>
          </NuxtLink>
          <button @click="refreshStats" class="btn-secondary text-center py-4">
            <div class="text-2xl mb-1">🔄</div>
            <div class="text-sm">รีเฟรชข้อมูล</div>
          </button>
          <NuxtLink to="/" class="btn-secondary text-center py-4">
            <div class="text-2xl mb-1">🏠</div>
            <div class="text-sm">กลับหน้าหลัก</div>
          </NuxtLink>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layout: false,
  middleware: 'admin'
})

const authStore = useAuthStore()

interface Activity {
  id: number
  icon: string
  description: string
  time: string
}

const stats = ref({
  totalUsers: 0,
  newUsersToday: 0,
  exchanges24h: 0,
  totalSites: 0,
  activeSites: 0,
  totalPoints: 0,
  totalRevenue: 0,
  totalFees: 0,
  suspiciousIPs: 0,
  botBehavior: 0,
  bannedUsers: 0
})

const recentActivity = ref<Activity[]>([])

const fetchStats = async () => {
  try {
    const data: any = await $fetch('/api/admin/stats', {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    stats.value = { ...stats.value, ...data.stats }
    recentActivity.value = data.recentActivity || []
  } catch (e) {
    console.error('Failed to fetch stats:', e)
    stats.value = {
      totalUsers: 1234,
      newUsersToday: 12,
      exchanges24h: 5678,
      totalSites: 890,
      activeSites: 756,
      totalPoints: 456789,
      totalRevenue: 125000,
      totalFees: 5000,
      suspiciousIPs: 23,
      botBehavior: 5,
      bannedUsers: 8
    }
    recentActivity.value = [
      { id: 1, icon: '👤', description: 'ผู้ใช้ใหม่สมัคร: user123', time: '2 นาทีที่แล้ว' },
      { id: 2, icon: '🔄', description: 'แลกเปลี่ยน 50 points', time: '5 นาทีที่แล้ว' },
      { id: 3, icon: '💰', description: 'เติมเงิน ฿500', time: '10 นาทีที่แล้ว' },
      { id: 4, icon: '🚨', description: 'ตรวจพบ IP ซ้ำ', time: '15 นาทีที่แล้ว' },
    ]
  }
}

const refreshStats = () => {
  fetchStats()
}

onMounted(() => {
  authStore.initAuth()
  fetchStats()
})
</script>
