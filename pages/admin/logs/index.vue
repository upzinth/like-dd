<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 class="text-xl font-semibold">📋 Logs & Reports</h2>
        <div class="flex gap-2">
          <select v-model="logFilter" class="input-field text-sm py-2">
            <option value="all">ทั้งหมด</option>
            <option value="clicks">Clicks</option>
            <option value="reports">Reports</option>
            <option value="ban">Ban/Unban</option>
            <option value="points">Points Adjust</option>
          </select>
          <button @click="exportLogs" class="btn-secondary text-sm px-4">
            📥 Export
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="card bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">👆</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Clicks วันนี้</p>
              <p class="text-2xl font-bold">{{ stats.clicksToday }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🚨</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">รายงานที่รอดำเนินการ</p>
              <p class="text-2xl font-bold text-red-400">{{ stats.pendingReports }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">⚠️</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">IP น่าสงสัย</p>
              <p class="text-2xl font-bold text-yellow-400">{{ stats.suspiciousIPs }}</p>
            </div>
          </div>
        </div>

        <div class="card bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
              <span class="text-2xl">🤖</span>
            </div>
            <div>
              <p class="text-gray-400 text-sm">Bot ที่ตรวจพบ</p>
              <p class="text-2xl font-bold">{{ stats.botDetected }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Click Logs -->
      <div class="card" v-if="logFilter === 'all' || logFilter === 'clicks'">
        <h3 class="text-lg font-semibold mb-4">👆 Click Logs (ล่าสุด 50 รายการ)</h3>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-700">
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">เวลา</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">ผู้คลิก</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Site</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Points</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">IP Address</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in clickLogs" :key="log.id" class="border-b border-gray-700/50 hover:bg-gray-800/50">
                <td class="py-3 px-4 text-sm text-gray-400">{{ log.time }}</td>
                <td class="py-3 px-4">{{ log.clicker }}</td>
                <td class="py-3 px-4">
                  <span class="text-xs">{{ log.siteType }}</span>
                  <p class="text-sm text-gray-400 truncate max-w-[150px]">{{ log.siteUrl }}</p>
                </td>
                <td class="py-3 px-4">
                  <span class="text-green-400 font-bold">+{{ log.points }}</span>
                </td>
                <td class="py-3 px-4 text-sm font-mono text-gray-400">{{ log.ip }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- User Reports -->
      <div class="card border-red-500/30" v-if="logFilter === 'all' || logFilter === 'reports'">
        <h3 class="text-lg font-semibold mb-4 flex items-center gap-2">
          <span class="text-red-400">🚨</span> รายงานจากผู้ใช้
        </h3>
        <div v-if="reports.length === 0" class="text-center py-8 text-gray-400">
          ไม่มีรายงานที่รอดำเนินการ
        </div>
        <div v-else class="space-y-3">
          <div v-for="report in reports" :key="report.id" class="bg-gray-800 rounded-xl p-4 border border-gray-700">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <span class="text-2xl">{{ report.type === 'cheating' ? '🚨' : report.type === 'broken' ? '🔗' : '📝' }}</span>
                <div>
                  <p class="font-medium">{{ report.title }}</p>
                  <p class="text-sm text-gray-400">โดย: {{ report.reporter }} | {{ report.time }}</p>
                </div>
              </div>
              <span :class="['px-2 py-1 rounded text-xs', report.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400']">
                {{ report.status === 'pending' ? '⏳ รอดำเนินการ' : '✅ จัดการแล้ว' }}
              </span>
            </div>
            <p class="text-sm text-gray-300 mb-3">{{ report.description }}</p>
            <div v-if="report.status === 'pending'" class="flex gap-2">
              <button @click="resolveReport(report)" class="btn-primary text-sm px-3 py-1">✅ จัดการแล้ว</button>
              <button @click="dismissReport(report)" class="btn-secondary text-sm px-3 py-1 bg-gray-700">❌ ยกเลิก</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Ban/Points Logs -->
      <div class="card" v-if="logFilter === 'all' || logFilter === 'ban' || logFilter === 'points'">
        <h3 class="text-lg font-semibold mb-4">⚙️ Admin Actions Log</h3>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-gray-700">
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">เวลา</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Admin</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Action</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">Target</th>
                <th class="text-left py-3 px-4 text-sm font-medium text-gray-400">รายละเอียด</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in adminLogs" :key="log.id" class="border-b border-gray-700/50 hover:bg-gray-800/50">
                <td class="py-3 px-4 text-sm text-gray-400">{{ log.time }}</td>
                <td class="py-3 px-4">{{ log.admin }}</td>
                <td class="py-3 px-4">
                  <span :class="['px-2 py-1 rounded text-xs', log.action === 'ban' ? 'bg-red-500/20 text-red-400' : log.action === 'points' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400']">
                    {{ log.action === 'ban' ? '🚫 Ban' : log.action === 'unban' ? '✅ Unban' : log.action === 'points' ? '💰 Points' : '⚙️ Other' }}
                  </span>
                </td>
                <td class="py-3 px-4">{{ log.target }}</td>
                <td class="py-3 px-4 text-sm">{{ log.details }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
const logFilter = ref('all')

const stats = ref({
  clicksToday: 1234,
  pendingReports: 5,
  suspiciousIPs: 12,
  botDetected: 3
})

const clickLogs = ref([
  { id: 1, time: '2024-02-13 14:30:25', clicker: 'user123', siteType: '👍 Facebook', siteUrl: 'facebook.com/page123', points: 2, ip: '192.168.1.100' },
  { id: 2, time: '2024-02-13 14:29:10', clicker: 'user456', siteType: '📷 Instagram', siteUrl: 'instagram.com/user456', points: 3, ip: '192.168.1.101' },
  { id: 3, time: '2024-02-13 14:28:45', clicker: 'user789', siteType: '📺 YouTube', siteUrl: 'youtube.com/channel789', points: 5, ip: '192.168.1.100' },
  { id: 4, time: '2024-02-13 14:27:30', clicker: 'user123', siteType: '🎵 TikTok', siteUrl: 'tiktok.com/@user123', points: 3, ip: '192.168.1.100' }
])

const reports = ref([
  { id: 1, type: 'cheating', title: 'สงสัยการโกง', reporter: 'honest_user', time: '2 ชั่วโมงที่แล้ว', description: 'ผู้ใช้ user123 คลิกเร็วเกินไป น่าจะใช้บอท', status: 'pending' },
  { id: 2, type: 'broken', title: 'ลิงก์เสีย', reporter: 'user456', time: '3 ชั่วโมงที่แล้ว', description: 'Site ID 456 ลิงก์ไปไม่ถูกต้อง', status: 'pending' },
  { id: 3, type: 'other', title: 'ไม่ได้รับ points', reporter: 'newbie', time: '5 ชั่วโมงที่แล้ว', description: 'คลิกแล้วแต่ไม่ได้รับ points', status: 'resolved' }
])

const adminLogs = ref([
  { id: 1, time: '2024-02-13 14:00:00', admin: 'admin1', action: 'ban', target: 'bot_account', details: 'ระงับบัญชี: พบพฤติกรรมบอท' },
  { id: 2, time: '2024-02-13 13:30:00', admin: 'admin1', action: 'points', target: 'user123', details: 'เพิ่ม 100 points: ชดเชย' },
  { id: 3, time: '2024-02-13 12:00:00', admin: 'admin2', action: 'unban', target: 'user789', details: 'ปลดระงับ: ตรวจสอบแล้วไม่ผิด' },
  { id: 4, time: '2024-02-13 10:00:00', admin: 'admin1', action: 'ban', target: 'spammer', details: 'ระงับบัญชี: สแปม' }
])

const resolveReport = (report) => {
  report.status = 'resolved'
}

const dismissReport = (report) => {
  reports.value = reports.value.filter(r => r.id !== report.id)
}

const exportLogs = () => {
  alert('Export logs to CSV (ฟีเจอร์นี้จะพัฒนาเพิ่ม)')
}
</script>
