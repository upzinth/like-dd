import { verifyToken, extractToken } from '../../utils/auth'
import { queryOne } from '../../utils/database'

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'Authorization')
  const token = extractToken(authHeader)

  if (!token) {
    throw createError({ statusCode: 401, message: 'กรุณาเข้าสู่ระบบ' })
  }

  const payload = verifyToken(token)
  if (!payload) {
    throw createError({ statusCode: 401, message: 'Token ไม่ถูกต้อง' })
  }

  // Get user stats
  const stats = await queryOne(
    `SELECT 
       u.points,
       u.hits_today as hitsToday,
       (SELECT COUNT(*) FROM sites WHERE user_id = u.id) as sitesCount,
       (SELECT COALESCE(SUM(total_clicks), 0) FROM sites WHERE user_id = u.id) as totalClicks
     FROM users u
     WHERE u.id = ?`,
    [payload.userId]
  )

  return {
    success: true,
    ...stats
  }
})
