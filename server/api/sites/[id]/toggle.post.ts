import { verifyToken, extractToken } from '../../../utils/auth'
import { execute, queryOne } from '../../../utils/database'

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

  const siteId = getRouterParam(event, 'id')

  // Verify ownership
  const site = await queryOne('SELECT id FROM sites WHERE id = ? AND user_id = ?', [siteId, payload.userId])
  if (!site) {
    throw createError({ statusCode: 404, message: 'ไม่พบ site นี้หรือคุณไม่มีสิทธิ์' })
  }

  // Toggle active status
  await execute('UPDATE sites SET is_active = NOT is_active WHERE id = ?', [siteId])

  return {
    success: true,
    message: 'อัปเดตสถานะสำเร็จ'
  }
})
