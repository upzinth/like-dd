<template>
  <NuxtLayout name="auth">
    <div class="card">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span class="text-3xl">👑</span>
        </div>
        <h1 class="text-2xl font-bold">สมัครสมาชิก</h1>
        <p class="text-gray-400 mt-2">สร้างบัญชีเพื่อเริ่มรับ likes ฟรี</p>
      </div>

      <!-- Success Message -->
      <div v-if="success" class="bg-green-500/20 border border-green-500/50 text-green-400 px-4 py-3 rounded-lg mb-6">
        {{ success }}
      </div>

      <!-- Error Message -->
      <div v-if="error" class="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6">
        {{ error }}
      </div>

      <!-- Register Form -->
      <form @submit.prevent="handleRegister" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Username</label>
          <input 
            v-model="username" 
            type="text" 
            class="input-field"
            placeholder="username"
            minlength="3"
            maxlength="50"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Email</label>
          <input 
            v-model="email" 
            type="email" 
            class="input-field"
            placeholder="your@email.com"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">รหัสผ่าน</label>
          <input 
            v-model="password" 
            type="password" 
            class="input-field"
            placeholder="••••••••"
            minlength="6"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">ยืนยันรหัสผ่าน</label>
          <input 
            v-model="confirmPassword" 
            type="password" 
            class="input-field"
            placeholder="••••••••"
            required
          />
        </div>

        <button 
          type="submit" 
          class="btn-primary w-full"
          :disabled="isLoading"
        >
          <span v-if="isLoading">กำลังสมัคร...</span>
          <span v-else>สมัครสมาชิก</span>
        </button>
      </form>

      <!-- Login Link -->
      <p class="text-center text-gray-400 mt-6">
        มีบัญชีอยู่แล้ว? 
        <NuxtLink to="/login" class="text-purple-400 hover:text-purple-300 font-medium">
          เข้าสู่ระบบ
        </NuxtLink>
      </p>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layout: false
})

const authStore = useAuthStore()
const router = useRouter()

const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')
const success = ref('')
const isLoading = ref(false)

const handleRegister = async () => {
  error.value = ''
  success.value = ''

  // Validate passwords match
  if (password.value !== confirmPassword.value) {
    error.value = 'รหัสผ่านไม่ตรงกัน'
    return
  }

  isLoading.value = true
  console.log('Starting registration...')

  try {
    const response = await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        username: username.value,
        email: email.value,
        password: password.value
      }
    })

    console.log('Registration response:', response)

    if (response.success) {
      authStore.setAuth(response.user, response.token)
      success.value = response.message
      
      // Redirect to dashboard after 1 second
      setTimeout(() => {
        router.push('/')
      }, 1000)
    }
  } catch (e: any) {
    console.error('Registration error:', e)
    error.value = e.data?.message || e.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่'
  } finally {
    isLoading.value = false
  }
}

// Redirect if already logged in
onMounted(() => {
  authStore.initAuth()
  if (authStore.isAuthenticated) {
    router.push('/')
  }
})
</script>
