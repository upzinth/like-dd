import { verifyToken, extractToken } from '../../utils/auth'
import { insert, queryOne } from '../../utils/database'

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

  const body = await readBody(event)
  const { site_type_id, url, title, cpc, total_limit, daily_limit, is_worldwide } = body

  // Validation
  if (!site_type_id || !url) {
    throw createError({ statusCode: 400, message: 'กรุณากรอกข้อมูลให้ครบ' })
  }

  if (cpc < 1 || cpc > 10) {
    throw createError({ statusCode: 400, message: 'CPC ต้องอยู่ระหว่าง 1-10' })
  }

  // Check user has enough points for at least one click
  const user = await queryOne('SELECT points FROM users WHERE id = ?', [payload.userId])
  if (!user || user.points < cpc) {
    throw createError({ statusCode: 400, message: 'Points ไม่เพียงพอ' })
  }

  // Insert site
  const siteId = await insert(
    `INSERT INTO sites (user_id, site_type_id, url, title, cpc, daily_limit, total_limit, is_worldwide)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [payload.userId, site_type_id, url, title || null, cpc, daily_limit || null, total_limit || null, is_worldwide ?? true]
  )

  return {
    success: true,
    message: 'เพิ่ม site สำเร็จ',
    site_id: siteId
  }
})
