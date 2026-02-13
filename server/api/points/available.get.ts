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

  // Get available sites (not owned by user, active, not clicked today by user)
  const sites = await query(
    `SELECT s.id, s.url, s.title, s.cpc, st.name as type_name, st.icon as type_icon
     FROM sites s
     JOIN site_types st ON s.site_type_id = st.id
     LEFT JOIN clicks c ON c.site_id = s.id AND c.clicker_user_id = ? AND DATE(c.clicked_at) = CURDATE()
     WHERE s.user_id != ?
       AND s.is_active = TRUE
       AND c.id IS NULL
       AND (s.total_limit IS NULL OR s.total_clicks < s.total_limit)
       AND (s.daily_limit IS NULL OR s.daily_clicks < s.daily_limit)
     ORDER BY s.cpc DESC, RAND()
     LIMIT 20`,
    [payload.userId, payload.userId]
  )

  return {
    success: true,
    sites
  }
})
