<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 class="text-xl font-semibold">🔄 จัดการการแลกเปลี่ยน & Categories</h2>
        <button @click="showAddCategory = true" class="btn-primary text-sm px-4">
          ➕ เพิ่ม Category
        </button>
      </div>

      <!-- Category Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">📂</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Categories</p>
              <p class="text-2xl font-bold">{{ categories.length }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">✅</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Active</p>
              <p class="text-2xl font-bold">{{ activeCategories }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🔄</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Exchanges 24h</p>
              <p class="text-2xl font-bold">{{ exchanges24h }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">📊</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">รอตรวจสอบ</p>
              <p class="text-2xl font-bold">{{ pendingReview }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- CPC Control Settings -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">⚙️ ตั้งค่า CPC (Cost Per Click)</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm text-gray-400 mb-2">CPC ขั้นต่ำ (Points)</label>
            <input v-model="cpcSettings.min" type="number" min="1" max="10" class="input-field" />
            <p class="text-xs text-gray-500 mt-1">ขั้นต่ำที่ผู้ใช้ตั้งได้</p>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">CPC สูงสุด (Points)</label>
            <input v-model="cpcSettings.max" type="number" min="1" max="50" class="input-field" />
            <p class="text-xs text-gray-500 mt-1">สูงสุดที่ผู้ใช้ตั้งได้</p>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">ระยะเวลารอก่อน Close (วินาที)</label>
            <input v-model="cpcSettings.waitTime" type="number" min="5" max="60" class="input-field" />
            <p class="text-xs text-gray-500 mt-1">เวลาที่ต้องรอก่อนปิดหน้าต่าง</p>
          </div>
          <div class="flex items-end">
            <button @click="saveCPCSettings" class="btn-primary w-full">บันทึกการตั้งค่า</button>
          </div>
        </div>
      </div>

      <!-- Categories Management -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">📂 จัดการ Categories</h3>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-700">
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Category</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Icon</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Points/Action</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">สถานะ</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="cat in categories" :key="cat.id" class="border-b border-gray-700/50 hover:bg-gray-800/50">
                <td class="py-3 px-4">
                  <div class="flex items-center gap-3">
                    <span class="text-2xl">{{ cat.icon }}</span>
                    <div>
                      <p class="font-medium">{{ cat.name }}</p>
                      <p class="text-xs text-gray-400">{{ cat.slug }}</p>
                    </div>
                  </div>
                </td>
                <td class="py-3 px-4 text-sm">{{ cat.icon }}</td>
                <td class="py-3 px-4">
                  <input 
                    v-model="cat.points_per_action" 
                    type="number" 
                    min="1" 
                    max="20"
                    class="w-20 bg-gray-700 rounded px-2 py-1 text-sm"
                    @change="updateCategory(cat)"
                  />
                </td>
                <td class="py-3 px-4">
                  <button 
                    @click="toggleCategory(cat)"
                    :class="['px-3 py-1 rounded text-sm', cat.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400']"
                  >
                    {{ cat.is_active ? '✅ ใช้งาน' : '🚫 ปิด' }}
                  </button>
                </td>
                <td class="py-3 px-4">
                  <button @click="editCategory(cat)" class="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30">
                    ✏️
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Sites Pending Review -->
      <div class="card border-yellow-500/30">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <span class="text-yellow-400">🔍</span> Sites รอตรวจสอบ
        </h3>
        <div v-if="pendingSites.length === 0" class="text-center py-8 text-gray-400">
          ไม่มี Sites รอตรวจสอบ
        </div>
        <div v-else class="space-y-3">
          <div v-for="site in pendingSites" :key="site.id" class="flex items-center justify-between py-3 border-b border-gray-700 last:border-0">
            <div class="flex items-center gap-3">
              <span class="text-2xl">{{ site.icon }}</span>
              <div>
                <p class="font-medium">{{ site.title || site.url }}</p>
                <p class="text-sm text-gray-400">{{ site.url }}</p>
                <p class="text-xs text-gray-500">โดย: {{ site.username }}</p>
              </div>
            </div>
            <div class="flex gap-2">
              <button @click="approveSite(site)" class="btn-primary text-sm px-3 py-1">✅ อนุมัติ</button>
              <button @click="rejectSite(site)" class="btn-secondary text-sm px-3 py-1 bg-red-500/20 text-red-400">❌ ปฏิเสธ</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add/Edit Category Modal -->
    <div v-if="showAddCategory || showEditCategory" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="card max-w-md w-full">
        <h3 class="text-lg font-semibold mb-4">{{ showEditCategory ? '✏️ แก้ไข Category' : '➕ เพิ่ม Category' }}</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">ชื่อ</label>
            <input v-model="categoryForm.name" type="text" class="input-field" placeholder="เช่น Facebook Page Like" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Slug (ใช้ใน URL)</label>
            <input v-model="categoryForm.slug" type="text" class="input-field" placeholder="เช่น facebook-page" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Icon (Emoji)</label>
            <input v-model="categoryForm.icon" type="text" class="input-field" placeholder="เช่น 👍" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Points ต่อการกระทำ</label>
            <input v-model="categoryForm.points_per_action" type="number" min="1" class="input-field" />
          </div>
          <div class="flex gap-2">
            <button @click="saveCategory" class="btn-primary flex-1">บันทึก</button>
            <button @click="closeCategoryModal" class="btn-secondary flex-1">ยกเลิก</button>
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

interface Category {
  id: number
  name: string
  slug: string
  icon: string
  points_per_action: number
  is_active: boolean
}

interface Site {
  id: number
  title: string
  url: string
  icon: string
  username: string
}

const categories = ref<Category[]>([])
const pendingSites = ref<Site[]>([])
const exchanges24h = ref(0)
const pendingReview = ref(0)

const cpcSettings = ref({
  min: 1,
  max: 10,
  waitTime: 30
})

const showAddCategory = ref(false)
const showEditCategory = ref(false)
const categoryForm = ref({
  id: 0,
  name: '',
  slug: '',
  icon: '👍',
  points_per_action: 1,
  is_active: true
})

const activeCategories = computed(() => categories.value.filter(c => c.is_active).length)

const fetchData = async () => {
  try {
    const [catsData, sitesData, settingsData] = await Promise.all([
      $fetch('/api/admin/categories', { headers: { Authorization: `Bearer ${authStore.token}` } }),
      $fetch('/api/admin/sites/pending', { headers: { Authorization: `Bearer ${authStore.token}` } }),
      $fetch('/api/admin/settings/cpc', { headers: { Authorization: `Bearer ${authStore.token}` } })
    ])
    
    categories.value = catsData.categories || []
    pendingSites.value = sitesData.sites || []
    exchanges24h.value = sitesData.exchanges24h || 0
    pendingReview.value = sitesData.pendingCount || 0
    cpcSettings.value = settingsData || cpcSettings.value
  } catch (e) {
    console.error('Failed to fetch data:', e)
    // Placeholder data
    categories.value = [
      { id: 1, name: 'Facebook Page Like', slug: 'facebook-page', icon: '👍', points_per_action: 2, is_active: true },
      { id: 2, name: 'Facebook Post Like', slug: 'facebook-post', icon: '❤️', points_per_action: 1, is_active: true },
      { id: 3, name: 'Instagram Follow', slug: 'instagram-follow', icon: '📷', points_per_action: 3, is_active: true }
    ]
  }
}

const updateCategory = async (cat: Category) => {
  try {
    await $fetch(`/api/admin/categories/${cat.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: { points_per_action: cat.points_per_action }
    })
  } catch (e) {
    console.error('Failed to update category:', e)
  }
}

const toggleCategory = async (cat: Category) => {
  try {
    await $fetch(`/api/admin/categories/${cat.id}/toggle`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    cat.is_active = !cat.is_active
  } catch (e) {
    console.error('Failed to toggle category:', e)
  }
}

const editCategory = (cat: Category) => {
  categoryForm.value = { ...cat }
  showEditCategory.value = true
}

const closeCategoryModal = () => {
  showAddCategory.value = false
  showEditCategory.value = false
  categoryForm.value = { id: 0, name: '', slug: '', icon: '👍', points_per_action: 1, is_active: true }
}

const saveCategory = async () => {
  try {
    const url = showEditCategory.value ? `/api/admin/categories/${categoryForm.value.id}` : '/api/admin/categories'
    const method = showEditCategory.value ? 'PUT' : 'POST'
    
    await $fetch(url, {
      method,
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: categoryForm.value
    })
    
    closeCategoryModal()
    fetchData()
  } catch (e) {
    console.error('Failed to save category:', e)
  }
}

const saveCPCSettings = async () => {
  try {
    await $fetch('/api/admin/settings/cpc', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: cpcSettings.value
    })
    alert('บันทึกการตั้งค่าสำเร็จ')
  } catch (e) {
    console.error('Failed to save CPC settings:', e)
  }
}

const approveSite = async (site: Site) => {
  try {
    await $fetch(`/api/admin/sites/${site.id}/approve`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    pendingSites.value = pendingSites.value.filter(s => s.id !== site.id)
    pendingReview.value--
  } catch (e) {
    console.error('Failed to approve site:', e)
  }
}

const rejectSite = async (site: Site) => {
  if (!confirm(`ปฏิเสธ site ${site.title || site.url}?`)) return
  try {
    await $fetch(`/api/admin/sites/${site.id}/reject`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    pendingSites.value = pendingSites.value.filter(s => s.id !== site.id)
    pendingReview.value--
  } catch (e) {
    console.error('Failed to reject site:', e)
  }
}

onMounted(() => {
  authStore.initAuth()
  fetchData()
})
</script>
