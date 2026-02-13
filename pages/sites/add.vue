<template>
  <NuxtLayout name="dashboard">
    <div class="max-w-2xl mx-auto">
      <div class="card">
        <h2 class="text-xl font-semibold mb-6">➕ เพิ่ม Site ใหม่</h2>

        <!-- Success Message -->
        <div v-if="success" class="bg-green-500/20 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg mb-6">
          {{ success }}
        </div>

        <!-- Error Message -->
        <div v-if="error" class="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6">
          {{ error }}
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Social Media Type -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              เลือก Social Media
            </label>
            <select v-model="form.site_type_id" class="input-field" required>
              <option value="">-- เลือกประเภท --</option>
              <option v-for="type in siteTypes" :key="type.id" :value="type.id">
                {{ type.icon }} {{ type.name }}
              </option>
            </select>
          </div>

          <!-- URL -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              URL ลิงก์
            </label>
            <input 
              v-model="form.url"
              type="url" 
              class="input-field"
              placeholder="https://facebook.com/yourpage"
              required
            />
          </div>

          <!-- Title -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              ชื่อ/Title (optional)
            </label>
            <input 
              v-model="form.title"
              type="text" 
              class="input-field"
              placeholder="เช่น My Facebook Page"
            />
          </div>

          <!-- CPC (Cost Per Click) -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              Points ต่อคลิก (CPC)
            </label>
            <select v-model="form.cpc" class="input-field" required>
              <option v-for="n in 10" :key="n" :value="n">
                {{ n }} points - ยิ่งสูงยิ่งได้คลิกเร็ว
              </option>
            </select>
            <p class="text-sm text-gray-400 mt-1">
              คุณจะเสีย {{ form.cpc }} points ต่อทุกคลิกที่ได้รับ
            </p>
          </div>

          <!-- Limits -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                <input type="checkbox" v-model="form.useTotalLimit" class="rounded">
                จำกัด Total
              </label>
              <input 
                v-if="form.useTotalLimit"
                v-model="form.total_limit"
                type="number" 
                class="input-field"
                placeholder="จำนวนคลิกทั้งหมด"
                min="1"
              />
            </div>
            <div>
              <label class="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                <input type="checkbox" v-model="form.useDailyLimit" class="rounded">
                จำกัด ต่อวัน
              </label>
              <input 
                v-if="form.useDailyLimit"
                v-model="form.daily_limit"
                type="number" 
                class="input-field"
                placeholder="คลิกต่อวัน"
                min="1"
              />
            </div>
          </div>

          <!-- Worldwide -->
          <div>
            <label class="flex items-center gap-2">
              <input type="checkbox" v-model="form.is_worldwide" class="rounded">
              <span class="text-gray-300">🌍 ทั่วโลก (ไม่จำกัดประเทศ)</span>
            </label>
          </div>

          <!-- Submit -->
          <button 
            type="submit" 
            class="btn-primary w-full"
            :disabled="isLoading"
          >
            <span v-if="isLoading">กำลังเพิ่ม...</span>
            <span v-else>เพิ่ม Site</span>
          </button>
        </form>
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
const router = useRouter()

interface SiteType {
  id: number
  name: string
  icon: string
}

const siteTypes = ref<SiteType[]>([])
const error = ref('')
const success = ref('')
const isLoading = ref(false)

const form = ref({
  site_type_id: '',
  url: '',
  title: '',
  cpc: 1,
  useTotalLimit: false,
  total_limit: null as number | null,
  useDailyLimit: false,
  daily_limit: null as number | null,
  is_worldwide: true
})

// Mapping ของ Social Media platforms
const socialLinks: Record<string, string> = {
  'Facebook': 'https://www.facebook.com',
  'Instagram': 'https://www.instagram.com',
  'Twitter': 'https://www.x.com',
  'X': 'https://www.x.com',
  'YouTube': 'https://www.youtube.com',
  'TikTok': 'https://www.tiktok.com',
  'Website': 'https://www.google.com'
}

// Watch for site type changes and open corresponding platform
watch(() => form.value.site_type_id, (newValue) => {
  if (!newValue) return
  
  const selectedType = siteTypes.value.find(type => type.id === Number(newValue))
  if (!selectedType) return
  
  // ตรวจสอบและเปิด URL ที่ตรงกัน
  for (const [key, url] of Object.entries(socialLinks)) {
    if (selectedType.name.includes(key)) {
      window.open(url, '_blank')
      break
    }
  }
})

const fetchSiteTypes = async () => {
  try {
    const data = await $fetch('/api/site-types')
    siteTypes.value = data.types || []
  } catch (e) {
    console.error('Failed to fetch site types:', e)
  }
}

const handleSubmit = async () => {
  error.value = ''
  success.value = ''
  isLoading.value = true

  try {
    await $fetch('/api/sites', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: {
        site_type_id: form.value.site_type_id,
        url: form.value.url,
        title: form.value.title,
        cpc: form.value.cpc,
        total_limit: form.value.useTotalLimit ? form.value.total_limit : null,
        daily_limit: form.value.useDailyLimit ? form.value.daily_limit : null,
        is_worldwide: form.value.is_worldwide
      }
    })

    success.value = 'เพิ่ม site สำเร็จ!'
    setTimeout(() => router.push('/sites/list'), 1500)
  } catch (e: any) {
    error.value = e.data?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่'
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  authStore.initAuth()
  fetchSiteTypes()
})
</script>
