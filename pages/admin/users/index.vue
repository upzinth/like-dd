<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 class="text-xl font-semibold">👥 จัดการผู้ใช้งาน</h2>
        <div class="flex gap-2">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="🔍 ค้นหาผู้ใช้..."
            class="input-field text-sm"
          />
          <button @click="fetchUsers" class="btn-primary text-sm px-4">
            รีเฟรช
          </button>
        </div>
      </div>

      <!-- Filter Tabs -->
      <div class="flex gap-2 flex-wrap">
        <button
          @click="filter = 'all'"
          :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600']"
        >
          ทั้งหมด ({{ stats.all }})
        </button>
        <button
          @click="filter = 'active'"
          :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', filter === 'active' ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600']"
        >
          ใช้งานอยู่ ({{ stats.active }})
        </button>
        <button
          @click="filter = 'banned'"
          :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', filter === 'banned' ? 'bg-red-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600']"
        >
          ถูกระงับ ({{ stats.banned }})
        </button>
        <button
          @click="filter = 'vip'"
          :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', filter === 'vip' ? 'bg-purple-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600']"
        >
          VIP ({{ stats.vip }})
        </button>
        <button
          @click="filter = 'suspicious'"
          :class="['px-4 py-2 rounded-lg text-sm font-medium transition-colors', filter === 'suspicious' ? 'bg-yellow-500 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600']"
        >
          🚨 น่าสงสัย ({{ stats.suspicious }})
        </button>
      </div>

      <!-- Users Table -->
      <div class="card overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-700">
              <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">ผู้ใช้</th>
              <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Points</th>
              <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">สถานะ</th>
              <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">สมัครเมื่อ</th>
              <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in filteredUsers" :key="user.id" class="border-b border-gray-700/50 hover:bg-gray-800/50">
              <td class="py-3 px-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {{ user.username.charAt(0).toUpperCase() }}
                  </div>
                  <div>
                    <p class="font-medium">{{ user.username }}</p>
                    <p class="text-sm text-gray-400">{{ user.email }}</p>
                    <p v-if="user.is_suspicious" class="text-xs text-yellow-400">⚠️ IP ซ้ำ/พฤติกรรมน่าสงสัย</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4">
                <span class="font-bold text-yellow-400">{{ user.points.toLocaleString() }}</span>
                <p class="text-xs text-gray-400">Clicks: {{ user.hits_today }}</p>
              </td>
              <td class="py-3 px-4">
                <div class="flex flex-wrap gap-1">
                  <span v-if="user.is_vip" class="badge badge-purple text-xs">⭐ VIP</span>
                  <span v-if="user.is_banned" class="badge bg-red-500/20 text-red-400 border border-red-500/30 text-xs">🚫 ระงับ</span>
                  <span v-else class="badge bg-green-500/20 text-green-400 border border-green-500/30 text-xs">✅ ปกติ</span>
                  <span v-if="!user.email_verified" class="badge bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">⏳ ยังไม่ยืนยัน</span>
                </div>
              </td>
              <td class="py-3 px-4 text-sm text-gray-400">
                {{ formatDate(user.created_at) }}
              </td>
              <td class="py-3 px-4">
                <div class="flex gap-2">
                  <button
                    @click="openAdjustPoints(user)"
                    class="p-2 bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30"
                    title="ปรับ Points"
                  >
                    💰
                  </button>
                  <button
                    v-if="!user.is_banned"
                    @click="banUser(user)"
                    class="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30"
                    title="ระงับบัญชี"
                  >
                    🚫
                  </button>
                  <button
                    v-else
                    @click="unbanUser(user)"
                    class="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30"
                    title="ปลดระงับ"
                  >
                    ✅
                  </button>
                  <button
                    @click="viewUserDetails(user)"
                    class="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30"
                    title="ดูรายละเอียด"
                  >
                    👁️
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div v-if="filteredUsers.length === 0" class="text-center py-8 text-gray-400">
          ไม่พบผู้ใช้
        </div>
      </div>

      <!-- Pagination -->
      <div class="flex justify-center gap-2">
        <button
          @click="page = Math.max(1, page - 1)"
          :disabled="page === 1"
          class="px-4 py-2 bg-gray-700 rounded-lg disabled:opacity-50"
        >
          ← ก่อนหน้า
        </button>
        <span class="px-4 py-2 bg-gray-800 rounded-lg">
          หน้า {{ page }} / {{ totalPages }}
        </span>
        <button
          @click="page = Math.min(totalPages, page + 1)"
          :disabled="page === totalPages"
          class="px-4 py-2 bg-gray-700 rounded-lg disabled:opacity-50"
        >
          ถัดไป →
        </button>
      </div>
    </div>

    <!-- Adjust Points Modal -->
    <div v-if="showAdjustModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="card max-w-md w-full">
        <h3 class="text-lg font-semibold mb-4">💰 ปรับ Points สำหรับ {{ selectedUser?.username }}</h3>
        <p class="text-sm text-gray-400 mb-4">Points ปัจจุบัน: {{ selectedUser?.points }}</p>
        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">จำนวน Points (บวก/ลบ)</label>
            <input
              v-model="pointsAdjustment"
              type="number"
              class="input-field"
              placeholder="เช่น 100 หรือ -50"
            />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">เหตุผล</label>
            <textarea
              v-model="adjustReason"
              class="input-field"
              rows="2"
              placeholder="ระบุเหตุผลการปรับ"
            ></textarea>
          </div>
          <div class="flex gap-2">
            <button @click="adjustPoints" class="btn-primary flex-1">ยืนยัน</button>
            <button @click="showAdjustModal = false" class="btn-secondary flex-1">ยกเลิก</button>
          </div>
        </div>
      </div>
    </div>

    <!-- User Details Modal -->
    <div v-if="showDetailsModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="card max-w-lg w-full max-h-[80vh] overflow-y-auto">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold">👤 รายละเอียดผู้ใช้</h3>
          <button @click="showDetailsModal = false" class="text-gray-400 hover:text-white">✕</button>
        </div>
        <div v-if="selectedUser" class="space-y-4">
          <div class="flex items-center gap-3">
            <div class="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-2xl text-white font-bold">
              {{ selectedUser.username.charAt(0).toUpperCase() }}
            </div>
            <div>
              <p class="text-xl font-bold">{{ selectedUser.username }}</p>
              <p class="text-gray-400">{{ selectedUser.email }}</p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="bg-gray-700/50 rounded-lg p-3">
              <p class="text-sm text-gray-400">Points</p>
              <p class="text-xl font-bold text-yellow-400">{{ selectedUser.points.toLocaleString() }}</p>
            </div>
            <div class="bg-gray-700/50 rounded-lg p-3">
              <p class="text-sm text-gray-400">Clicks วันนี้</p>
              <p class="text-xl font-bold">{{ selectedUser.hits_today }}</p>
            </div>
          </div>
          <div class="space-y-2">
            <p class="text-sm text-gray-400">ประวัติการแลกเปลี่ยน</p>
            <div v-if="userDetails.transactions?.length" class="space-y-2 max-h-40 overflow-y-auto">
              <div v-for="tx in userDetails.transactions" :key="tx.id" class="flex justify-between py-2 border-b border-gray-700">
                <span class="text-sm">{{ tx.description || tx.type }}</span>
                <span :class="tx.amount > 0 ? 'text-green-400' : 'text-red-400'">{{ tx.amount > 0 ? '+' : '' }}{{ tx.amount }}</span>
              </div>
            </div>
            <p v-else class="text-sm text-gray-500">ไม่มีข้อมูล</p>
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
  middleware: 'admin'
})

const authStore = useAuthStore()

interface User {
  id: number
  username: string
  email: string
  points: number
  hits_today: number
  is_vip: boolean
  is_banned: boolean
  email_verified: boolean
  is_suspicious: boolean
  created_at: string
}

const users = ref<User[]>([])
const filteredUsers = ref<User[]>([])
const searchQuery = ref('')
const filter = ref('all')
const page = ref(1)
const totalPages = ref(1)
const stats = ref({ all: 0, active: 0, banned: 0, vip: 0, suspicious: 0 })

const showAdjustModal = ref(false)
const showDetailsModal = ref(false)
const selectedUser = ref<User | null>(null)
const pointsAdjustment = ref(0)
const adjustReason = ref('')
const userDetails = ref({ transactions: [] })

const fetchUsers = async () => {
  try {
    const data = await $fetch('/api/admin/users', {
      headers: { Authorization: `Bearer ${authStore.token}` },
      params: { page: page.value, search: searchQuery.value, filter: filter.value }
    })
    users.value = data.users || []
    stats.value = data.stats || stats.value
    totalPages.value = data.totalPages || 1
    applyFilter()
  } catch (e) {
    console.error('Failed to fetch users:', e)
    // Placeholder data
    users.value = [
      { id: 1, username: 'user1', email: 'user1@test.com', points: 1000, hits_today: 25, is_vip: true, is_banned: false, email_verified: true, is_suspicious: false, created_at: '2024-01-15' },
      { id: 2, username: 'user2', email: 'user2@test.com', points: 500, hits_today: 10, is_vip: false, is_banned: false, email_verified: true, is_suspicious: true, created_at: '2024-01-20' },
      { id: 3, username: 'bot_account', email: 'bot@test.com', points: 50, hits_today: 200, is_vip: false, is_banned: true, email_verified: false, is_suspicious: true, created_at: '2024-02-01' }
    ]
    stats.value = { all: 1234, active: 1200, banned: 8, vip: 45, suspicious: 23 }
    applyFilter()
  }
}

const applyFilter = () => {
  let result = users.value
  
  if (filter.value === 'active') {
    result = result.filter(u => !u.is_banned)
  } else if (filter.value === 'banned') {
    result = result.filter(u => u.is_banned)
  } else if (filter.value === 'vip') {
    result = result.filter(u => u.is_vip)
  } else if (filter.value === 'suspicious') {
    result = result.filter(u => u.is_suspicious)
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(u => 
      u.username.toLowerCase().includes(query) || 
      u.email.toLowerCase().includes(query)
    )
  }
  
  filteredUsers.value = result
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('th-TH')
}

const openAdjustPoints = (user: User) => {
  selectedUser.value = user
  pointsAdjustment.value = 0
  adjustReason.value = ''
  showAdjustModal.value = true
}

const adjustPoints = async () => {
  if (!selectedUser.value) return
  try {
    await $fetch(`/api/admin/users/${selectedUser.value.id}/adjust-points`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: { amount: pointsAdjustment.value, reason: adjustReason.value }
    })
    showAdjustModal.value = false
    fetchUsers()
  } catch (e) {
    console.error('Failed to adjust points:', e)
  }
}

const banUser = async (user: User) => {
  if (!confirm(`ระงับบัญชี ${user.username}?`)) return
  try {
    await $fetch(`/api/admin/users/${user.id}/ban`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    fetchUsers()
  } catch (e) {
    console.error('Failed to ban user:', e)
  }
}

const unbanUser = async (user: User) => {
  if (!confirm(`ปลดระงับบัญชี ${user.username}?`)) return
  try {
    await $fetch(`/api/admin/users/${user.id}/unban`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    fetchUsers()
  } catch (e) {
    console.error('Failed to unban user:', e)
  }
}

const viewUserDetails = async (user: User) => {
  selectedUser.value = user
  showDetailsModal.value = true
  try {
    const data = await $fetch(`/api/admin/users/${user.id}/details`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    userDetails.value = data
  } catch (e) {
    userDetails.value = { transactions: [] }
  }
}

watch([filter, searchQuery], applyFilter)
watch(page, fetchUsers)

onMounted(() => {
  authStore.initAuth()
  fetchUsers()
})
</script>
