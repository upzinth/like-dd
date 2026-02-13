<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <!-- Header -->
      <h2 class="text-xl font-semibold">⚙️ ตั้งค่าระบบ</h2>

      <!-- General Settings -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">🌐 ตั้งค่าทั่วไป</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm text-gray-400 mb-2">ชื่อเว็บไซต์</label>
            <input v-model="settings.siteName" type="text" class="input-field" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">URL เว็บไซต์</label>
            <input v-model="settings.siteUrl" type="url" class="input-field" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">อีเมลติดต่อ</label>
            <input v-model="settings.contactEmail" type="email" class="input-field" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">เวอร์ชัน</label>
            <input v-model="settings.version" type="text" class="input-field" disabled />
          </div>
        </div>
      </div>

      <!-- Point Settings -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">💰 ตั้งค่า Points</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label class="block text-sm text-gray-400 mb-2">Points เริ่มต้น (ผู้ใช้ใหม่)</label>
            <input v-model="settings.defaultPoints" type="number" class="input-field" min="0" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">CPC ขั้นต่ำ</label>
            <input v-model="settings.minCPC" type="number" class="input-field" min="1" max="10" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">CPC สูงสุด</label>
            <input v-model="settings.maxCPC" type="number" class="input-field" min="1" max="50" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">จำกัด Clicks ต่อวัน (ผู้ใช้ปกติ)</label>
            <input v-model="settings.maxClicksPerDay" type="number" class="input-field" min="1" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">จำกัด Clicks ต่อวัน (VIP)</label>
            <input v-model="settings.maxClicksPerDayVIP" type="number" class="input-field" min="1" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">โบนัส VIP (%)</label>
            <input v-model="settings.vipBonus" type="number" class="input-field" min="0" max="100" />
          </div>
        </div>
      </div>

      <!-- Security Settings -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">🔒 ตั้งค่าความปลอดภัย</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm text-gray-400 mb-2">ระดับการตรวจจับ IP ซ้ำ</label>
            <select v-model="settings.ipCheckLevel" class="input-field">
              <option value="low">ต่ำ (ปล่อยผ่าน)</option>
              <option value="medium">ปานกลาง (เตือน)</option>
              <option value="high">สูง (บล็อกอัตโนมัติ)</option>
            </select>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">จำนวนคลิกที่น่าสงสัย/ชม.</label>
            <input v-model="settings.suspiciousClicksPerHour" type="number" class="input-field" min="10" />
          </div>
          <div class="flex items-center gap-3">
            <input v-model="settings.requireEmailVerification" type="checkbox" id="emailVerify" class="w-5 h-5 rounded" />
            <label for="emailVerify" class="text-sm text-gray-300">บังคับยืนยันอีเมล</label>
          </div>
          <div class="flex items-center gap-3">
            <input v-model="settings.enableCaptcha" type="checkbox" id="captcha" class="w-5 h-5 rounded" />
            <label for="captcha" class="text-sm text-gray-300">เปิดใช้ CAPTCHA</label>
          </div>
        </div>
      </div>

      <!-- Maintenance Mode -->
      <div class="card border-yellow-500/30 bg-yellow-500/5">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <span class="text-yellow-400">🛠️</span> โหมด Maintenance
        </h3>
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <input v-model="settings.maintenanceMode" type="checkbox" id="maintenance" class="w-5 h-5 rounded" />
            <label for="maintenance" class="text-sm text-yellow-400 font-medium">เปิดโหมด Maintenance (เว็บจะปิดให้ใช้งาน)</label>
          </div>
          <div v-if="settings.maintenanceMode">
            <label class="block text-sm text-gray-400 mb-2">ข้อความแจ้ง</label>
            <textarea v-model="settings.maintenanceMessage" class="input-field" rows="2" placeholder="เว็บไซต์อยู่ระหว่างปรับปรุง..."></textarea>
          </div>
        </div>
      </div>

      <!-- API Keys -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">🔑 API Keys (Social Media)</h3>
        <div class="space-y-4">
          <div v-for="api in apiKeys" :key="api.name" class="flex items-center gap-4 p-3 bg-gray-800 rounded-lg">
            <span class="text-2xl">{{ api.icon }}</span>
            <div class="flex-1">
              <p class="font-medium">{{ api.name }}</p>
              <input 
                v-model="api.key" 
                :type="api.show ? 'text' : 'password'" 
                class="w-full bg-gray-700 rounded px-3 py-1 text-sm mt-1" 
                placeholder="API Key"
              />
            </div>
            <button @click="api.show = !api.show" class="p-2 text-gray-400 hover:text-white">
              {{ api.show ? '🙈' : '👁️' }}
            </button>
            <button @click="testAPI(api)" class="btn-secondary text-sm px-3 py-1">
              ทดสอบ
            </button>
          </div>
        </div>
      </div>

      <!-- Save Button -->
      <div class="flex gap-4">
        <button @click="saveSettings" class="btn-primary flex-1 py-3">
          💾 บันทึกการตั้งค่าทั้งหมด
        </button>
        <button @click="resetSettings" class="btn-secondary px-6">
          🔄 รีเซ็ต
        </button>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
const settings = ref({
  siteName: 'Like-DD',
  siteUrl: 'http://localhost:3000',
  contactEmail: 'admin@like-dd.com',
  version: '1.0.0',
  defaultPoints: 100,
  minCPC: 1,
  maxCPC: 10,
  maxClicksPerDay: 50,
  maxClicksPerDayVIP: 100,
  vipBonus: 20,
  ipCheckLevel: 'medium',
  suspiciousClicksPerHour: 100,
  requireEmailVerification: true,
  enableCaptcha: false,
  maintenanceMode: false,
  maintenanceMessage: 'เว็บไซต์อยู่ระหว่างปรับปรุง กรุณากลับมาใหม่ภายหลัง'
})

const apiKeys = ref([
  { name: 'Facebook API', icon: '👍', key: '', show: false },
  { name: 'YouTube API', icon: '📺', key: '', show: false },
  { name: 'Instagram API', icon: '📷', key: '', show: false },
  { name: 'TikTok API', icon: '🎵', key: '', show: false }
])

const saveSettings = () => {
  alert('บันทึกการตั้งค่าสำเร็จ!')
}

const resetSettings = () => {
  if (confirm('รีเซ็ตการตั้งค่าทั้งหมด?')) {
    location.reload()
  }
}

const testAPI = (api) => {
  alert(`กำลังทดสอบ ${api.name}...`)
}
</script>
