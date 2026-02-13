import { defineEventHandler, getHeader, createError, getQuery } from 'h3'
import jwt from 'jsonwebtoken'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const authHeader = getHeader(event, 'Authorization')
  
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }
  
  const token = authHeader.substring(7)
  
  try {
    jwt.verify(token, config.jwtSecret)
  } catch {
    throw createError({ statusCode: 401, message: 'Invalid token' })
  }

  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const limit = 20
  const list = query.list as string || ''
  const sort = query.sort as string || 'date_desc'
  const tag = query.tag as string || ''

  // Demo data - in production, fetch from database
  const demoFiles = [
    { id: 1, title: 'Nature Wallpaper', url: '/uploads/nature.jpg', thumbnail: '/uploads/nature_thumb.jpg', type: 'image', likes: 142, tags: ['wallpaper', 'nature', 'HD'], created_at: '2026-02-01T10:00:00Z' },
    { id: 2, title: 'City Night', url: '/uploads/city.jpg', thumbnail: '/uploads/city_thumb.jpg', type: 'image', likes: 98, tags: ['wallpaper', 'city', 'night'], created_at: '2026-02-02T10:00:00Z' },
    { id: 3, title: 'Mountain View', url: '/uploads/mountain.jpg', thumbnail: '/uploads/mountain_thumb.jpg', type: 'image', likes: 256, tags: ['wallpaper', 'mountain'], created_at: '2026-02-03T10:00:00Z' },
    { id: 4, title: 'Promo Video', url: '/uploads/video1.mp4', type: 'video', likes: 45, tags: ['reel', 'promo'], created_at: '2026-02-04T10:00:00Z' },
    { id: 5, title: 'Tutorial', url: '/uploads/tutorial.mp4', type: 'video', likes: 78, tags: ['video', 'tutorial'], created_at: '2026-02-05T10:00:00Z' },
    { id: 6, title: 'Product Guide', url: '/uploads/guide.pdf', type: 'document', likes: 12, tags: ['pdf', 'guide'], created_at: '2026-02-06T10:00:00Z' },
  ]

  let files = [...demoFiles]

  // Filter by type
  if (list === 'images') {
    files = files.filter(f => f.type === 'image')
  } else if (list === 'videos') {
    files = files.filter(f => f.type === 'video')
  } else if (list === 'documents') {
    files = files.filter(f => f.type === 'document')
  }

  // Filter by tag
  if (tag) {
    const tags = tag.split(',').map(t => t.trim().toLowerCase())
    files = files.filter(f => f.tags.some(t => tags.includes(t.toLowerCase())))
  }

  // Sort
  switch (sort) {
    case 'date_asc':
      files.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      break
    case 'likes_desc':
      files.sort((a, b) => b.likes - a.likes)
      break
    case 'title_asc':
      files.sort((a, b) => a.title.localeCompare(b.title))
      break
    default: // date_desc
      files.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  }

  // Pagination
  const total = files.length
  const totalPages = Math.ceil(total / limit)
  const start = (page - 1) * limit
  files = files.slice(start, start + limit)

  return {
    files,
    total,
    page,
    totalPages
  }
})
