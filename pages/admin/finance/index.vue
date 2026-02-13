<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 class="text-xl font-semibold">💰 การเงิน & แพ็กเกจ</h2>
        <button @click="showAddPackage = true" class="btn-primary text-sm px-4">
          ➕ เพิ่มแพ็กเกจ
        </button>
      </div>

      <!-- Financial Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">💵</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">รายได้รวม</p>
              <p class="text-2xl font-bold text-green-400">฿{{ stats.totalRevenue.toLocaleString() }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">📦</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">การสั่งซื้อ</p>
              <p class="text-2xl font-bold">{{ stats.totalOrders }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">👥</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">ลูกค้า</p>
              <p class="text-2xl font-bold">{{ stats.totalCustomers }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🔄</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">รออนุมัติ</p>
              <p class="text-2xl font-bold text-yellow-400">{{ stats.pendingApproval }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Revenue Chart (Simple) -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">📈 รายได้ 7 วันล่าสุด</h3>
        <div class="flex items-end gap-2 h-40">
          <div v-for="(day, index) in revenueChart" :key="index" class="flex-1 flex flex-col items-center gap-1">
            <div 
              :style="{ height: `${(day.amount / maxRevenue) * 100}%` }"
              class="w-full bg-gradient-to-t from-green-500 to-green-400 rounded-t min-h-[20px]"
            ></div>
            <span class="text-xs text-gray-400">{{ day.day }}</span>
            <span class="text-xs text-green-400">฿{{ (day.amount / 1000).toFixed(0) }}k</span>
          </div>
        </div>
      </div>

      <!-- Packages Management -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">📦 แพ็กเกจ Points</h3>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-700">
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">แพ็กเกจ</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Points</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">ราคา</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">ส่วนลด</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">สถานะ</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="pkg in packages" :key="pkg.id" class="border-b border-gray-700/50 hover:bg-gray-800/50">
                <td class="py-3 px-4">
                  <div class="flex items-center gap-3">
                    <span class="text-2xl">{{ pkg.icon || '📦' }}</span>
                    <div>
                      <p class="font-medium">{{ pkg.name }}</p>
                      <p class="text-xs text-gray-400">{{ pkg.description }}</p>
                    </div>
                  </div>
                </td>
                <td class="py-3 px-4">
                  <span class="font-bold text-yellow-400">{{ pkg.points.toLocaleString() }}</span>
                </td>
                <td class="py-3 px-4">
                  <span class="font-bold text-green-400">฿{{ pkg.price.toLocaleString() }}</span>
                </td>
                <td class="py-3 px-4">
                  <span v-if="pkg.discount_percent > 0" class="badge bg-red-500/20 text-red-400 text-xs">
                    -{{ pkg.discount_percent }}%
                  </span>
                  <span v-else class="text-gray-500 text-sm">-</span>
                </td>
                <td class="py-3 px-4">
                  <button 
                    @click="togglePackage(pkg)"
                    :class="['px-3 py-1 rounded text-sm', pkg.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400']"
                  >
                    {{ pkg.is_active ? '✅ ขาย' : '🚫 ปิด' }}
                  </button>
                </td>
                <td class="py-3 px-4">
                  <div class="flex gap-2">
                    <button @click="editPackage(pkg)" class="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30">
                      ✏️
                    </button>
                    <button @click="deletePackage(pkg)" class="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30">
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Payment Gateways -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">💳 ช่องทางชำระเงิน</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div v-for="gateway in paymentGateways" :key="gateway.id" class="bg-gray-800 rounded-xl p-4 border border-gray-700">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-3">
                <span class="text-2xl">{{ gateway.icon }}</span>
                <span class="font-medium">{{ gateway.name }}</span>
              </div>
              <button 
                @click="toggleGateway(gateway)"
                :class="['w-12 h-6 rounded-full relative transition-colors', gateway.is_active ? 'bg-green-500' : 'bg-gray-600']"
              >
                <span :class="['absolute top-1 w-4 h-4 rounded-full bg-white transition-transform', gateway.is_active ? 'left-7' : 'left-1']"></span>
              </button>
            </div>
            <p class="text-sm text-gray-400 mb-3">{{ gateway.description }}</p>
            <div v-if="gateway.is_active" class="text-xs text-green-400">
              ✅ พร้อมใช้งาน
            </div>
            <div v-else class="text-xs text-red-400">
              🚫 ปิดใช้งาน
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="card">
        <h3 class="text-lg font-semibold mb-4">🛒 คำสั่งซื้อล่าสุด</h3>
        <div v-if="recentOrders.length === 0" class="text-center py-8 text-gray-400">
          ไม่มีคำสั่งซื้อ
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-700">
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Order ID</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">ลูกค้า</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">แพ็กเกจ</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">ยอด</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">สถานะ</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">วันที่</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in recentOrders" :key="order.id" class="border-b border-gray-700/50 hover:bg-gray-800/50">
                <td class="py-3 px-4 text-sm">#{{ order.id }}</td>
                <td class="py-3 px-4">{{ order.username }}</td>
                <td class="py-3 px-4">{{ order.package_name }}</td>
                <td class="py-3 px-4 text-green-400">฿{{ order.amount.toLocaleString() }}</td>
                <td class="py-3 px-4">
                  <span :class="['px-2 py-1 rounded text-xs', order.status === 'completed' ? 'bg-green-500/20 text-green-400' : order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400']">
                    {{ order.status === 'completed' ? '✅ สำเร็จ' : order.status === 'pending' ? '⏳ รอดำเนินการ' : '❌ ยกเลิก' }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-gray-400">{{ order.created_at }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Add/Edit Package Modal -->
    <div v-if="showAddPackage || showEditPackage" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div class="card max-w-md w-full">
        <h3 class="text-lg font-semibold mb-4">{{ showEditPackage ? '✏️ แก้ไขแพ็กเกจ' : '➕ เพิ่มแพ็กเกจ' }}</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-sm text-gray-400 mb-2">ชื่อแพ็กเกจ</label>
            <input v-model="packageForm.name" type="text" class="input-field" placeholder="เช่น Starter Pack" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">รายละเอียด</label>
            <input v-model="packageForm.description" type="text" class="input-field" placeholder="คำอธิบายสั้นๆ" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm text-gray-400 mb-2">จำนวน Points</label>
              <input v-model="packageForm.points" type="number" min="1" class="input-field" />
            </div>
            <div>
              <label class="block text-sm text-gray-400 mb-2">ราคา (บาท)</label>
              <input v-model="packageForm.price" type="number" min="1" class="input-field" />
            </div>
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">ส่วนลด (%)</label>
            <input v-model="packageForm.discount_percent" type="number" min="0" max="100" class="input-field" />
          </div>
          <div>
            <label class="block text-sm text-gray-400 mb-2">Icon (Emoji)</label>
            <input v-model="packageForm.icon" type="text" class="input-field" placeholder="เช่น 📦" />
          </div>
          <div class="flex gap-2">
            <button @click="savePackage" class="btn-primary flex-1">บันทึก</button>
            <button @click="closePackageModal" class="btn-secondary flex-1">ยกเลิก</button>
          </div>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
const stats = ref({
  totalRevenue: 125000,
  totalOrders: 156,
  totalCustomers: 89,
  pendingApproval: 3
})

const revenueChart = ref([
  { day: 'จ', amount: 15000 },
  { day: 'อ', amount: 22000 },
  { day: 'พ', amount: 18000 },
  { day: 'พฤ', amount: 25000 },
  { day: 'ศ', amount: 30000 },
  { day: 'ส', amount: 28000 },
  { day: 'อา', amount: 12000 }
])

const maxRevenue = computed(() => Math.max(...revenueChart.value.map(d => d.amount)))

const packages = ref([
  { id: 1, name: 'Starter Pack', description: 'เหมาะสำหรับผู้เริ่มต้น', points: 1000, price: 100, discount_percent: 0, icon: '📦', is_active: true },
  { id: 2, name: 'Pro Pack', description: 'คุ้มค่าที่สุด', points: 5000, price: 450, discount_percent: 10, icon: '💎', is_active: true },
  { id: 3, name: 'VIP Pack', description: 'สำหรับ VIP', points: 20000, price: 1500, discount_percent: 25, icon: '👑', is_active: true }
])

const paymentGateways = ref([
  { id: 1, name: 'PayPal', icon: '💳', description: 'ชำระผ่าน PayPal', is_active: true },
  { id: 2, name: 'Bank Transfer', icon: '🏦', description: 'โอนผ่านธนาคาร', is_active: true },
  { id: 3, name: 'TrueMoney', icon: '📱', description: 'ทรูมันนี่ วอลเล็ท', is_active: false },
  { id: 4, name: 'PromptPay', icon: '⚡', description: 'พร้อมเพย์ QR', is_active: true }
])

const recentOrders = ref([
  { id: 1001, username: 'user123', package_name: 'Pro Pack', amount: 450, status: 'completed', created_at: '2024-02-13 14:30' },
  { id: 1002, username: 'vip_user', package_name: 'VIP Pack', amount: 1500, status: 'pending', created_at: '2024-02-13 13:15' },
  { id: 1003, username: 'newbie', package_name: 'Starter Pack', amount: 100, status: 'completed', created_at: '2024-02-13 12:00' }
])

const showAddPackage = ref(false)
const showEditPackage = ref(false)
const packageForm = ref({
  id: 0,
  name: '',
  description: '',
  points: 1000,
  price: 100,
  discount_percent: 0,
  icon: '📦',
  is_active: true
})

const editPackage = (pkg) => {
  packageForm.value = { ...pkg }
  showEditPackage.value = true
}

const closePackageModal = () => {
  showAddPackage.value = false
  showEditPackage.value = false
  packageForm.value = { id: 0, name: '', description: '', points: 1000, price: 100, discount_percent: 0, icon: '📦', is_active: true }
}

const savePackage = () => {
  if (showEditPackage.value) {
    const index = packages.value.findIndex(p => p.id === packageForm.value.id)
    if (index !== -1) packages.value[index] = { ...packageForm.value }
  } else {
    packages.value.push({ ...packageForm.value, id: Date.now() })
  }
  closePackageModal()
}

const deletePackage = (pkg) => {
  if (confirm(`ลบแพ็กเกจ ${pkg.name}?`)) {
    packages.value = packages.value.filter(p => p.id !== pkg.id)
  }
}

const togglePackage = (pkg) => {
  pkg.is_active = !pkg.is_active
}

const toggleGateway = (gateway) => {
  gateway.is_active = !gateway.is_active
}
</script>
