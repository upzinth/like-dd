import { verifyToken, extractToken } from '../../utils/auth'
import { queryOne } from '../../utils/database'

interface User {
  id: number
  username: string
  email: string
  points: number
  is_vip: boolean
  hits_today: number
  email_verified: boolean
}

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'Authorization')
  const token = extractToken(authHeader)

  if (!token) {
    throw createError({
      statusCode: 401,
      message: 'กรุณาเข้าสู่ระบบ'
    })
  }

  const payload = verifyToken(token)

  if (!payload) {
    throw createError({
      statusCode: 401,
      message: 'Token ไม่ถูกต้องหรือหมดอายุ'
    })
  }

  // Get fresh user data from database
  const user = await queryOne<User>(
    'SELECT id, username, email, points, is_vip, hits_today, email_verified FROM users WHERE id = ?',
    [payload.userId]
  )

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'ไม่พบข้อมูลผู้ใช้'
    })
  }

  return {
    success: true,
    user
  }
})
