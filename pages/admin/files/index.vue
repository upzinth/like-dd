<template>
  <NuxtLayout name="admin">
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-lg sm:text-xl font-semibold">📁 File Management</h2>
          <p class="text-gray-400 text-sm">Browse and manage uploaded files</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="card">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- List Type -->
          <div>
            <label class="text-sm text-gray-400 mb-1 block">Type</label>
            <select v-model="filters.list" class="input-field">
              <option value="">All Types</option>
              <option value="images">Images</option>
              <option value="videos">Videos</option>
              <option value="documents">Documents</option>
            </select>
          </div>

          <!-- Sort -->
          <div>
            <label class="text-sm text-gray-400 mb-1 block">Sort By</label>
            <select v-model="filters.sort" class="input-field">
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="likes_desc">Most Likes</option>
              <option value="title_asc">Title A-Z</option>
            </select>
          </div>

          <!-- Tag Filter -->
          <div>
            <label class="text-sm text-gray-400 mb-1 block">Tag</label>
            <input 
              v-model="filters.tag" 
              type="text" 
              class="input-field"
              placeholder="Filter by tag..."
            />
          </div>

          <!-- Search -->
          <div>
            <label class="text-sm text-gray-400 mb-1 block">Search</label>
            <input 
              v-model="filters.search" 
              type="text" 
              class="input-field"
              placeholder="🔍 Search files..."
            />
          </div>
        </div>
      </div>

      <!-- Files Grid -->
      <div v-if="loading" class="card text-center py-12">
        <div class="animate-spin text-4xl mb-4">⏳</div>
        <p class="text-gray-400">Loading files...</p>
      </div>

      <div v-else-if="files.length === 0" class="card text-center py-12">
        <p class="text-lg mb-2 text-gray-400">No files found</p>
        <p class="text-sm text-gray-500">Try adjusting your filters</p>
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <div 
          v-for="file in files" 
          :key="file.id"
          class="card p-0 overflow-hidden group"
        >
          <!-- Preview -->
          <div class="aspect-video bg-gray-800 relative">
            <img 
              v-if="file.type === 'image'" 
              :src="file.thumbnail || file.url" 
              :alt="file.title"
              class="w-full h-full object-cover"
            />
            <div v-else class="w-full h-full flex items-center justify-center text-4xl">
              {{ getFileIcon(file.type) }}
            </div>
            
            <!-- Hover Actions -->
            <div class="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button @click="viewFile(file)" class="p-2 bg-blue-500 rounded-lg hover:bg-blue-600">
                👁️
              </button>
              <button @click="deleteFile(file)" class="p-2 bg-red-500 rounded-lg hover:bg-red-600">
                🗑️
              </button>
            </div>
          </div>

          <!-- Info -->
          <div class="p-3">
            <p class="font-medium truncate">{{ file.title || 'Untitled' }}</p>
            <div class="flex items-center justify-between mt-2 text-sm text-gray-400">
              <span>{{ formatDate(file.created_at) }}</span>
              <span class="badge badge-purple text-xs">{{ file.likes || 0 }} ❤️</span>
            </div>
            <div v-if="file.tags?.length" class="flex flex-wrap gap-1 mt-2">
              <span 
                v-for="tag in file.tags.slice(0, 3)" 
                :key="tag"
                class="text-xs bg-gray-700 px-2 py-0.5 rounded"
              >
                {{ tag }}
              </span>
              <span v-if="file.tags.length > 3" class="text-xs text-gray-500">
                +{{ file.tags.length - 3 }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="flex justify-center gap-2">
        <button 
          @click="goToPage(pagination.page - 1)"
          :disabled="pagination.page <= 1"
          class="btn-secondary disabled:opacity-50"
        >
          ← Prev
        </button>
        <span class="flex items-center px-4 text-gray-400">
          Page {{ pagination.page }} of {{ pagination.totalPages }}
        </span>
        <button 
          @click="goToPage(pagination.page + 1)"
          :disabled="pagination.page >= pagination.totalPages"
          class="btn-secondary disabled:opacity-50"
        >
          Next →
        </button>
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
const route = useRoute()
const router = useRouter()

interface FileItem {
  id: number
  title: string
  url: string
  thumbnail?: string
  type: string
  likes: number
  tags: string[]
  created_at: string
}

const loading = ref(true)
const files = ref<FileItem[]>([])

const filters = ref({
  list: route.query.list as string || '',
  sort: route.query.sort as string || 'date_desc',
  tag: route.query.tag as string || '',
  search: ''
})

const pagination = ref({
  page: parseInt(route.query.page as string) || 1,
  totalPages: 1,
  total: 0
})

const fetchFiles = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (filters.value.list) params.append('list', filters.value.list)
    if (filters.value.sort) params.append('sort', filters.value.sort)
    if (filters.value.tag) params.append('tag', filters.value.tag)
    params.append('page', pagination.value.page.toString())

    const data = await $fetch(`/api/admin/files?${params.toString()}`, {
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    
    const result = data as { files: FileItem[], total: number, page: number, totalPages: number }
    files.value = result.files || []
    pagination.value.total = result.total || 0
    pagination.value.totalPages = result.totalPages || 1
  } catch (e) {
    console.error('Failed to fetch files:', e)
    // Demo data for now
    files.value = [
      { id: 1, title: 'Sample Image 1', url: '/demo.jpg', type: 'image', likes: 42, tags: ['wallpaper', 'nature'], created_at: new Date().toISOString() },
      { id: 2, title: 'Sample Video', url: '/demo.mp4', type: 'video', likes: 18, tags: ['reel'], created_at: new Date().toISOString() },
      { id: 3, title: 'Document', url: '/demo.pdf', type: 'document', likes: 5, tags: ['pdf'], created_at: new Date().toISOString() },
    ]
  } finally {
    loading.value = false
  }
}

const getFileIcon = (type: string) => {
  switch (type) {
    case 'image': return '🖼️'
    case 'video': return '🎬'
    case 'document': return '📄'
    default: return '📁'
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const viewFile = (file: FileItem) => {
  window.open(file.url, '_blank')
}

const deleteFile = async (file: FileItem) => {
  if (!confirm(`Delete "${file.title}"?`)) return
  
  try {
    await $fetch(`/api/admin/files/${file.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authStore.token}` }
    })
    files.value = files.value.filter(f => f.id !== file.id)
  } catch (e) {
    console.error('Failed to delete file:', e)
    alert('Failed to delete file')
  }
}

const goToPage = (page: number) => {
  pagination.value.page = page
  router.push({ query: { ...route.query, page } })
  fetchFiles()
}

// Watch for filter changes
watch(filters, () => {
  pagination.value.page = 1
  fetchFiles()
}, { deep: true })

onMounted(() => {
  authStore.initAuth()
  fetchFiles()
})
</script>
