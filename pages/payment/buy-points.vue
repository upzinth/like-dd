<template>
  <NuxtLayout name="dashboard">
    <div class="space-y-6">
      <!-- Header -->
      <div class="card bg-gradient-to-r from-purple-600/20 to-pink-600/20 border-purple-500/30 text-center">
        <h2 class="text-2xl font-bold mb-2">💳 Buy Points</h2>
        <p class="text-gray-400">ซื้อ points เพื่อรับ likes เร็วขึ้น</p>
        <div class="mt-4">
          <span class="text-yellow-400 font-bold text-2xl">{{ authStore.user?.points?.toLocaleString() || 0 }}</span>
          <span class="text-gray-400 ml-2">points ปัจจุบัน</span>
        </div>
      </div>

      <!-- Payment Methods -->
      <div class="card">
        <div class="flex justify-center gap-2 mb-6 bg-gray-800 rounded-full p-1 flex-wrap">
          <button 
            v-for="method in paymentMethods"
            :key="method.id"
            @click="selectedMethod = method.id; resetQR()"
            :class="[
              'py-2 px-4 md:px-6 rounded-full transition-all font-medium text-sm md:text-base',
              selectedMethod === method.id 
                ? 'bg-white text-gray-900 shadow' 
                : 'text-gray-400 hover:text-white'
            ]"
          >
            {{ method.name }}
            <span v-if="method.bonus" class="text-green-500 text-xs ml-1">({{ method.bonus }})</span>
          </button>
        </div>

        <!-- QR PAY Payment -->
        <div v-if="selectedMethod === 'qrpay'" class="space-y-6">
          <div class="text-center">
            <div class="inline-block bg-gradient-to-br from-blue-500 to-cyan-500 p-1 rounded-2xl mb-4">
              <div class="bg-gray-900 rounded-xl p-3">
                <span class="text-4xl">📱</span>
              </div>
            </div>
            <p class="text-xl font-bold mb-2">QR PAY - พร้อมเพย์</p>
            <p class="text-green-400 font-semibold">⚡ รับ points ทันทีหลังชำระเงิน!</p>
          </div>

          <!-- Package Selection (only show if no QR generated) -->
          <div v-if="!qrData" class="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div 
              v-for="pkg in qrPackages"
              :key="pkg.points"
              @click="selectedPackage = pkg"
              :class="[
                'card cursor-pointer transition-all hover:scale-105',
                selectedPackage?.points === pkg.points 
                  ? 'border-blue-500 bg-blue-500/10' 
                  : 'border-gray-700'
              ]"
            >
              <div class="text-center">
                <p class="text-2xl md:text-3xl font-bold text-blue-400">{{ pkg.points.toLocaleString() }}</p>
                <p class="text-gray-400 text-sm">points</p>
                <p class="text-lg font-bold mt-2 text-green-400">฿{{ pkg.priceTHB }}</p>
              </div>
            </div>
          </div>

          <!-- Generate QR Button -->
          <button 
            v-if="!qrData && selectedPackage"
            class="btn-primary w-full text-xl" 
            :disabled="isLoading"
            @click="generateQR"
          >
            <span v-if="isLoading">กำลังสร้าง QR...</span>
            <span v-else>สร้าง QR ชำระเงิน - ฿{{ selectedPackage.priceTHB }}</span>
          </button>

          <!-- QR Code Display -->
          <div v-if="qrData" class="text-center space-y-4">
            <div class="inline-block bg-white p-4 rounded-2xl">
              <img 
                v-if="qrData.qrImageUrl" 
                :src="qrData.qrImageUrl" 
                alt="QR Code"
                class="w-64 h-64 object-contain"
              />
              <div v-else class="w-64 h-64 flex items-center justify-center">
                <span class="text-gray-600">QR Code</span>
              </div>
            </div>
            
            <div>
              <p class="text-2xl font-bold text-yellow-400 mb-2">
                ยอดชำระ: ฿{{ selectedPackage?.priceTHB }}
              </p>
              <p class="text-sm text-gray-400 mb-1">
                Ref: {{ qrData.refId }}
              </p>
              <p class="text-sm text-gray-400">
                สแกน QR Code ด้วยแอป Mobile Banking
              </p>
            </div>

            <!-- Payment Status -->
            <div class="bg-gray-800 rounded-xl p-4">
              <div v-if="paymentStatus === 'checking'" class="flex items-center justify-center gap-2">
                <div class="animate-spin w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                <span class="text-blue-400">กำลังตรวจสอบการชำระเงิน...</span>
              </div>
              <div v-else-if="paymentStatus === 'completed'" class="text-green-400">
                ✓ ชำระเงินสำเร็จ! ได้รับ {{ selectedPackage?.points }} points
              </div>
              <div v-else class="text-gray-400">
                รอการชำระเงิน...
              </div>
            </div>

            <div class="flex gap-4">
              <button 
                class="btn-primary flex-1"
                :disabled="paymentStatus === 'checking'"
                @click="checkPayment"
              >
                🔄 ตรวจสอบการชำระเงิน
              </button>
              <button 
                class="btn-secondary flex-1"
                @click="resetQR"
              >
                ยกเลิก
              </button>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="error" class="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-center">
            {{ error }}
          </div>
        </div>

        <!-- Card Payment -->
        <div v-else-if="selectedMethod === 'card'" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div 
              v-for="pkg in packages"
              :key="pkg.points"
              @click="selectedPackage = pkg"
              :class="[
                'card cursor-pointer transition-all hover:scale-105',
                selectedPackage?.points === pkg.points 
                  ? 'border-purple-500 bg-purple-500/10' 
                  : 'border-gray-700'
              ]"
            >
              <div class="text-center">
                <p class="text-3xl font-bold text-purple-400">{{ pkg.points.toLocaleString() }}</p>
                <p class="text-gray-400">points</p>
                <p class="text-xl font-bold mt-2">${{ pkg.price }}</p>
              </div>
            </div>
          </div>
          
          <button class="btn-primary w-full text-xl" :disabled="!selectedPackage">
            BUY NOW - ${{ selectedPackage?.price || 0 }}
          </button>
          <p class="text-center text-sm text-gray-400">
            ⚠️ ระบบชำระเงินอยู่ระหว่างพัฒนา
          </p>
        </div>

        <!-- Crypto Payment -->
        <div v-else class="text-center py-8">
          <p class="text-xl mb-4">{{ selectedMethod === 'coinbase' ? '🪙 CoinBase' : '₿ Crypto' }}</p>
          <p class="text-green-400 font-semibold mb-4">รับโบนัส +10% เมื่อชำระด้วย Crypto!</p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div 
              v-for="pkg in packages"
              :key="pkg.points"
              @click="selectedPackage = pkg"
              :class="[
                'card cursor-pointer transition-all hover:scale-105',
                selectedPackage?.points === pkg.points 
                  ? 'border-purple-500 bg-purple-500/10' 
                  : 'border-gray-700'
              ]"
            >
              <div class="text-center">
                <p class="text-3xl font-bold text-purple-400">{{ Math.floor(pkg.points * 1.1).toLocaleString() }}</p>
                <p class="text-gray-400">points (+10%)</p>
                <p class="text-xl font-bold mt-2">${{ pkg.price }}</p>
              </div>
            </div>
          </div>
          <button class="btn-primary w-full text-xl" :disabled="!selectedPackage">
            BUY NOW
          </button>
          <p class="text-center text-sm text-gray-400 mt-4">
            ⚠️ ระบบชำระเงินอยู่ระหว่างพัฒนา
          </p>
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

const paymentMethods = [
  { id: 'qrpay', name: '📱 QR PAY', bonus: 'พร้อมเพย์' },
  { id: 'card', name: 'Card', bonus: null },
  { id: 'coinbase', name: 'CoinBase', bonus: '10% Extra' },
  { id: 'crypto', name: 'Crypto', bonus: '10% Extra' }
]

const packages = [
  { points: 1000, price: 10 },
  { points: 5000, price: 45 },
  { points: 10000, price: 80 }
]

// QR PAY packages in Thai Baht
const qrPackages = [
  { points: 100, priceTHB: 35 },
  { points: 500, priceTHB: 150 },
  { points: 1000, priceTHB: 290 },
  { points: 3000, priceTHB: 799 },
  { points: 5000, priceTHB: 1290 },
  { points: 10000, priceTHB: 2490 }
]

const selectedMethod = ref('qrpay')
const selectedPackage = ref<{ points: number; price?: number; priceTHB?: number } | null>(null)
const isLoading = ref(false)
const error = ref('')
const qrData = ref<{ refId: string; qrImageUrl: string | null; qrData: any } | null>(null)
const paymentStatus = ref<'pending' | 'checking' | 'completed'>('pending')

// Generate QR Code
const generateQR = async () => {
  if (!selectedPackage.value?.priceTHB) return
  
  isLoading.value = true
  error.value = ''
  
  try {
    const response = await $fetch('/api/payment/qr-create', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: {
        amount: selectedPackage.value.priceTHB,
        points: selectedPackage.value.points
      }
    })
    
    if (response.success) {
      qrData.value = {
        refId: response.refId,
        qrImageUrl: response.qrImageUrl || response.qrData,
        qrData: response.qrData
      }
      paymentStatus.value = 'pending'
      
      // Auto-check payment every 5 seconds
      startPaymentCheck()
    }
  } catch (e: any) {
    error.value = e.data?.message || 'ไม่สามารถสร้าง QR ได้'
  } finally {
    isLoading.value = false
  }
}

// Check Payment Status
let checkInterval: ReturnType<typeof setInterval> | null = null

const checkPayment = async () => {
  if (!qrData.value?.refId || !selectedPackage.value) return
  
  paymentStatus.value = 'checking'
  
  try {
    const response = await $fetch('/api/payment/qr-check', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
      body: {
        refId: qrData.value.refId,
        points: selectedPackage.value.points
      }
    })
    
    if (response.status === 'completed') {
      paymentStatus.value = 'completed'
      authStore.updatePoints(response.newPoints)
      stopPaymentCheck()
      
      // Show success and reset after 3 seconds
      setTimeout(() => {
        resetQR()
      }, 3000)
    } else {
      paymentStatus.value = 'pending'
    }
  } catch (e: any) {
    error.value = e.data?.message || 'ไม่สามารถตรวจสอบสถานะได้'
    paymentStatus.value = 'pending'
  }
}

const startPaymentCheck = () => {
  stopPaymentCheck()
  checkInterval = setInterval(checkPayment, 5000)
}

const stopPaymentCheck = () => {
  if (checkInterval) {
    clearInterval(checkInterval)
    checkInterval = null
  }
}

const resetQR = () => {
  stopPaymentCheck()
  qrData.value = null
  selectedPackage.value = null
  paymentStatus.value = 'pending'
  error.value = ''
}

// Reset package when method changes
watch(selectedMethod, () => {
  resetQR()
})

onMounted(() => {
  authStore.initAuth()
})

onUnmounted(() => {
  stopPaymentCheck()
})
</script>
