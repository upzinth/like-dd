<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 class="text-xl font-semibold">🎫 ระบบ Support & Marketing</h2>
        <div class="flex gap-2">
          <button @click="showNewTicket = true" class="btn-primary text-sm px-4">
            ➕ สร้าง Ticket
          </button>
          <button @click="showCouponModal = true" class="btn-secondary text-sm px-4">
            🎁 สร้าง Coupon
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🎫</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Tickets รอตอบ</p>
              <p class="text-2xl font-bold">{{ stats.pendingTickets }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🎁</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Coupons ใช้งาน</p>
              <p class="text-2xl font-bold">{{ stats.activeCoupons }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">📧</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Newsletter</p>
              <p class="text-2xl font-bold">{{ stats.subscribers }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">⭐</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Daily Bonus</p>
              <p class="text-2xl font-bold text-yellow-400">{{ dailyBonus.active ? 'ON' : 'OFF' }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Support Tickets -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold">🎫 Support Tickets</h3>
          <div class="flex gap-2">
            <button 
              @click="ticketFilter = 'all'" 
              :class="['px-3 py-1 rounded text-sm', ticketFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-700']"
            >
              ทั้งหมด
            </button>
            <button 
              @click="ticketFilter = 'pending'" 
              :class="['px-3 py-1 rounded text-sm', ticketFilter === 'pending' ? 'bg-yellow-500 text-white' : 'bg-gray-700']"
            >
              รอตอบ
            </button>
            <button 
              @click="ticketFilter = 'resolved'" 
              :class="['px-3 py-1 rounded text-sm', ticketFilter === 'resolved' ? 'bg-green-500 text-white' : 'bg-gray-700']"
            >
              จบแล้ว
            </button>
          </div>
        </div>
        <div v-if="filteredTickets.length === 0" class="text-center py-8 text-gray-400">
          ไม่มี tickets
        </div>
        <div v-else class="space-y-3">
          <div v-for="ticket in filteredTickets" :key="ticket.id" class="bg-gray-800 rounded-xl p-4 border border-gray-700">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <span class="text-2xl">{{ ticket.priority === 'high' ? '🔴' : ticket.priority === 'medium' ? '🟡' : '🟢' }}</span>
                <div>
                  <p class="font-medium">{{ ticket.subject }}</p>
                  <p class="text-sm text-gray-400">โดย: {{ ticket.user }} | {{ ticket.time }}</p>
                </div>
              </div>
              <span :class="['px-2 py-1 rounded text-xs', ticket.status === 'open' ? 'bg-yellow-500/20 text-yellow-400' : ticket.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400']">
                {{ ticket.status === 'open' ? '🟡 เปิด' : ticket.status === 'in_progress' ? '🔵 กำลังดำเนินการ' : '✅ จบแล้ว' }}
              </span>
            </div>
            <p class="text-sm text-gray-300 mb-3">{{ ticket.message }}</p>
            <div v-if="ticket.status !== 'closed'" class="flex gap-2">
              <button @click="replyTicket(ticket)" class="btn-primary text-sm px-3 py-1">💬 ตอบกลับ</button>
              <button @click="closeTicket(ticket)" class="btn-secondary text-sm px-3 py-1 bg-gray-700">✅ จบ Ticket</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Coupons & Promotions -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">🎁 Coupons & Promotions</h3>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-700">
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Code</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">รางวัล</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">ใช้แล้ว/ทั้งหมด</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">หมดอายุ</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">สถานะ</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="coupon in coupons" :key="coupon.id" class="border-b border-gray-700/50 hover:bg-gray-800/50">
                <td class="py-3 px-4">
                  <span class="font-mono bg-gray-700 px-2 py-1 rounded">{{ coupon.code }}</span>
                </td>
                <td class="py-3 px-4">
                  <span v-if="coupon.type === 'points'" class="text-yellow-400">{{ coupon.value }} Points</span>
                  <span v-else-if="coupon.type === 'percent'" class="text-green-400">ลด {{ coupon.value }}%</span>
                  <span v-else class="text-purple-400">VIP {{ coupon.value }} วัน</span>
                </td>
                <td class="py-3 px-4">{{ coupon.used }} / {{ coupon.limit }}</td>
                <td class="py-3 px-4 text-sm text-gray-400">{{ coupon.expires }}</td>
                <td class="py-3 px-4">
                  <button 
                    @click="toggleCoupon(coupon)"
                    :class="['px-3 py-1 rounded text-sm', coupon.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400']"
                  >
                    {{ coupon.is_active ? '✅ ใช้งาน' : '🚫 หมดอายุ' }}
                  </button>
                </td>
                <td class="py-3 px-4">
                  <button @click="deleteCoupon(coupon)" class="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30">
                    🗑️
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Daily Bonus Settings -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">⭐ Daily Bonus Settings</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">เปิดใช้งาน Daily Bonus</label>
            <button 
              @click="dailyBonus.active = !dailyBonus.active"
              :class="['w-full px-4 py-2 rounded-lg font-medium transition-colors', dailyBonus.active ? 'bg-green-500 text-white' : 'bg-gray-700 text-gray-400']"
            >
              {{ dailyBonus.active ? '✅ เปิดใช้งาน' : '🚫 ปิดใช้งาน' }}
            </button>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Points ที่ให้</label>
            <input v-model="dailyBonus.points" type="number" class="input-field" min="1" max="100" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">ต้องคลิกขั้นต่ำ (ครั้ง)</label>
            <input v-model="dailyBonus.minClicks" type="number" class="input-field" min="1" max="50" />
          </div>
          <div class="flex items-end">
            <button @click="saveBonusSettings" class="btn-primary w-full">บันทึก</button>
          </div>
        </div>
      </div>

      <!-- Newsletter -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">📧 Newsletter / ประกาศ</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">หัวข้อ</label>
            <input v-model="newsletter.subject" type="text" class="input-field" placeholder="หัวข้อข่าวสาร" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">ข้อความ</label>
            <textarea v-model="newsletter.message" class="input-field" rows="4" placeholder="ข้อความที่จะส่งถึงผู้ใช้ทั้งหมด..."></textarea>
          </div>
          <div class="flex gap-2">
            <button @click="sendNewsletter" class="btn-primary" :disabled="!newsletter.subject || !newsletter.message">
              📧 ส่งถึงผู้ใช้ทั้งหมด ({{ stats.subscribers }} คน)
            </button>
            <button @click="previewNewsletter" class="btn-secondary">
              👁️ Preview
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Reply Ticket Modal -->
    <div v-if="showReplyModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="card max-w-lg w-full">
        <h3 class="text-lg font-semibold mb-4">💬 ตอบกลับ Ticket #{{ selectedTicket?.id }}</h3>
        <div class="bg-gray-700 rounded-lg p-3 mb-4">
          <p class="text-sm text-gray-300">{{ selectedTicket?.message }}</p>
        </div>
        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">ข้อความตอบกลับ</label>
            <textarea v-model="replyMessage" class="input-field" rows="4" placeholder="พิมพ์ข้อความตอบกลับ..."></textarea>
          </div>
          <div class="flex gap-2">
            <button @click="sendReply" class="btn-primary flex-1">ส่งตอบกลับ</button>
            <button @click="showReplyModal = false" class="btn-secondary flex-1">ยกเลิก</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Coupon Modal -->
    <div v-if="showCouponModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="card max-w-md w-full">
        <h3 class="text-lg font-semibold mb-4">🎁 สร้าง Coupon</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">Code</label>
            <input v-model="couponForm.code" type="text" class="input-field" placeholder="เช่น WELCOME2024" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">ประเภท</label>
            <select v-model="couponForm.type" class="input-field">
              <option value="points">Points</option>
              <option value="percent">ส่วนลด %</option>
              <option value="vip">VIP วัน</option>
            </select>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">จำนวน / เปอร์เซ็นต์ / วัน</label>
            <input v-model="couponForm.value" type="number" class="input-field" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">จำกัดจำนวนใช้</label>
            <input v-model="couponForm.limit" type="number" class="input-field" min="1" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">หมดอายุ</label>
            <input v-model="couponForm.expires" type="date" class="input-field" />
          </div>
          <div class="flex gap-2">
            <button @click="createCoupon" class="btn-primary flex-1">สร้าง Coupon</button>
            <button @click="showCouponModal = false" class="btn-secondary flex-1">ยกเลิก</button>
          </div>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
const stats = ref({
  pendingTickets: 5,
  activeCoupons: 8,
  subscribers: 1234,
  totalTickets: 45
})

const ticketFilter = ref('all')
const tickets = ref([
  { id: 1, subject: 'ไม่ได้รับ points', message: 'ฉันคลิกแล้วแต่ไม่ได้รับ points', user: 'user123', time: '1 ชั่วโมงที่แล้ว', status: 'open', priority: 'high' },
  { id: 2, subject: 'ลิงก์เสีย', message: 'Site ที่ฉันเพิ่มลิงก์เสีย', user: 'user456', time: '2 ชั่วโมงที่แล้ว', status: 'in_progress', priority: 'medium' },
  { id: 3, subject: 'ขอคืนเงิน', message: 'อยากขอคืนเงินค่าแพ็กเกจ', user: 'vip_user', time: '3 ชั่วโมงที่แล้ว', status: 'open', priority: 'high' },
  { id: 4, subject: 'สอบถามการใช้งาน', message: 'วิธีใช้ระบบยังไงครับ', user: 'newbie', time: '5 ชั่วโมงที่แล้ว', status: 'closed', priority: 'low' }
])

const filteredTickets = computed(() => {
  if (ticketFilter.value === 'all') return tickets.value
  if (ticketFilter.value === 'pending') return tickets.value.filter(t => t.status === 'open' || t.status === 'in_progress')
  return tickets.value.filter(t => t.status === 'closed')
})

const coupons = ref([
  { id: 1, code: 'WELCOME100', type: 'points', value: 100, used: 45, limit: 100, expires: '2024-12-31', is_active: true },
  { id: 2, code: 'VIP50OFF', type: 'percent', value: 50, used: 12, limit: 50, expires: '2024-06-30', is_active: true },
  { id: 3, code: 'WEEKEND20', type: 'points', value: 20, used: 89, limit: 100, expires: '2024-03-01', is_active: false }
])

const dailyBonus = ref({
  active: true,
  points: 10,
  minClicks: 5
})

const newsletter = ref({
  subject: '',
  message: ''
})

const showReplyModal = ref(false)
const showCouponModal = ref(false)
const showNewTicket = ref(false)
const selectedTicket = ref(null)
const replyMessage = ref('')

const couponForm = ref({
  code: '',
  type: 'points',
  value: 100,
  limit: 100,
  expires: ''
})

const replyTicket = (ticket) => {
  selectedTicket.value = ticket
  replyMessage.value = ''
  showReplyModal.value = true
}

const sendReply = () => {
  if (selectedTicket.value) {
    selectedTicket.value.status = 'in_progress'
  }
  showReplyModal.value = false
}

const closeTicket = (ticket) => {
  ticket.status = 'closed'
}

const toggleCoupon = (coupon) => {
  coupon.is_active = !coupon.is_active
}

const deleteCoupon = (coupon) => {
  if (confirm(`ลบ coupon ${coupon.code}?`)) {
    coupons.value = coupons.value.filter(c => c.id !== coupon.id)
  }
}

const createCoupon = () => {
  coupons.value.push({
    id: Date.now(),
    ...couponForm.value,
    used: 0,
    is_active: true
  })
  showCouponModal.value = false
  couponForm.value = { code: '', type: 'points', value: 100, limit: 100, expires: '' }
}

const saveBonusSettings = () => {
  alert('บันทึกการตั้งค่า Daily Bonus สำเร็จ')
}

const sendNewsletter = () => {
  if (confirm(`ส่งข่าวสารถึงผู้ใช้ ${stats.value.subscribers} คน?`)) {
    alert('ส่งข่าวสารสำเร็จ!')
    newsletter.value = { subject: '', message: '' }
  }
}

const previewNewsletter = () => {
  alert(`Subject: ${newsletter.value.subject}\n\n${newsletter.value.message}`)
}
</script>
