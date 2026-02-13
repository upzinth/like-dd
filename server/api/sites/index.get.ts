import { verifyToken, extractToken } from '../../utils/auth'
import { query } from '../../utils/database'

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

  const sites = await query(
    `SELECT s.*, st.name as type_name, st.icon as type_icon
     FROM sites s
     JOIN site_types st ON s.site_type_id = st.id
     WHERE s.user_id = ?
     ORDER BY s.created_at DESC`,
    [payload.userId]
  )

  return {
    success: true,
    sites
  }
})
