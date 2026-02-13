<template>
  <NuxtLayout name="auth">
    <div class="card text-center">
      <!-- Logo -->
      <div class="mb-6">
        <div class="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span class="text-3xl">✉️</span>
        </div>
        <h1 class="text-2xl font-bold">ยืนยันอีเมล</h1>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="py-8">
        <div class="animate-spin w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p class="text-gray-400">กำลังตรวจสอบ...</p>
      </div>

      <!-- Success State -->
      <div v-else-if="isSuccess" class="space-y-4">
        <div class="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
          <span class="text-4xl">✅</span>
        </div>
        <h2 class="text-xl font-semibold text-green-400">ยืนยันอีเมลสำเร็จ!</h2>
        <p class="text-gray-400">อีเมลของคุณได้รับการยืนยันแล้ว คุณสามารถใช้งานระบบได้เต็มรูปแบบ</p>
        <NuxtLink to="/login" class="btn-primary inline-block mt-4">
          เข้าสู่ระบบ
        </NuxtLink>
      </div>

      <!-- Error State -->
      <div v-else class="space-y-4">
        <div class="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
          <span class="text-4xl">❌</span>
        </div>
        <h2 class="text-xl font-semibold text-red-400">ไม่สามารถยืนยันอีเมลได้</h2>
        <p class="text-gray-400">{{ errorMessage }}</p>
        <div class="flex flex-col gap-3 mt-4">
          <button 
            v-if="canResend"
            @click="resendEmail" 
            class="btn-primary"
            :disabled="isResending"
          >
            <span v-if="isResending">กำลังส่ง...</span>
            <span v-else">ส่งอีเมลยืนยันใหม่</span>
          </button>
          <NuxtLink to="/login" class="btn-secondary inline-block">
            กลับไปหน้าเข้าสู่ระบบ
          </NuxtLink>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layout: false
})

const route = useRoute()
const authStore = useAuthStore()

const isLoading = ref(true)
const isSuccess = ref(false)
const isResending = ref(false)
const canResend = ref(true)
const errorMessage = ref('')

const token = computed(() => route.query.token as string)

const verifyEmail = async () => {
  if (!token.value) {
    isLoading.value = false
    isSuccess.value = false
    errorMessage.value = 'ไม่พบ token สำหรับยืนยันอีเมล'
    return
  }

  try {
    const response = await $fetch('/api/auth/verify-email', {
      method: 'GET',
      query: { token: token.value }
    })

    if (response.success) {
      isSuccess.value = true
    }
  } catch (e: any) {
    isSuccess.value = false
    errorMessage.value = e.data?.message || 'Token ไม่ถูกต้องหรือหมดอายุแล้ว'
  } finally {
    isLoading.value = false
  }
}

const resendEmail = async () => {
  if (!authStore.token) {
    errorMessage.value = 'กรุณาเข้าสู่ระบบก่อนเพื่อขอส่งอีเมลยืนยันใหม่'
    canResend.value = false
    return
  }

  isResending.value = true
  try {
    const response = await $fetch('/api/auth/resend-verification', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })

    if (response.success) {
      alert('ส่งอีเมลยืนยันใหม่สำเร็จ กรุณาตรวจสอบ inbox')
    }
  } catch (e: any) {
    errorMessage.value = e.data?.message || 'ไม่สามารถส่งอีเมลได้'
  } finally {
    isResending.value = false
  }
}

onMounted(() => {
  verifyEmail()
})
</script>
