<template>
  <NuxtLayout name="auth">
    <div class="card">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span class="text-3xl">👑</span>
        </div>
        <h1 class="text-2xl font-bold">Like-DD</h1>
        <p class="text-gray-400 mt-2">เข้าสู่ระบบเพื่อเริ่มรับ likes ฟรี</p>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-6">
        {{ error }}
      </div>

      <!-- Login Form -->
      <form @submit.prevent="handleLogin" class="space-y-4">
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
            required
          />
        </div>

        <button 
          type="submit" 
          class="btn-primary w-full"
          :disabled="isLoading"
        >
          <span v-if="isLoading">กำลังเข้าสู่ระบบ...</span>
          <span v-else>เข้าสู่ระบบ</span>
        </button>
      </form>

      <!-- Register Link -->
      <p class="text-center text-gray-400 mt-6">
        ยังไม่มีบัญชี? 
        <NuxtLink to="/register" class="text-purple-400 hover:text-purple-300 font-medium">
          สมัครสมาชิก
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

const email = ref('')
const password = ref('')
const error = ref('')
const isLoading = ref(false)

const handleLogin = async () => {
  error.value = ''
  isLoading.value = true

  try {
    const response = await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value }
    })

    if (response.success) {
      authStore.setAuth(response.user, response.token)
      await router.push('/')
    }
  } catch (e: any) {
    error.value = e.data?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่'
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
