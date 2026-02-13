import { verifyToken, extractToken } from '../../utils/auth'
import { query, queryOne, insert, execute } from '../../utils/database'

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
  const { site_id } = body

  if (!site_id) {
    throw createError({ statusCode: 400, message: 'ไม่พบ site_id' })
  }

  // Get site info
  const site = await queryOne(
    `SELECT s.*, u.id as owner_id, u.points as owner_points
     FROM sites s
     JOIN users u ON s.user_id = u.id
     WHERE s.id = ? AND s.is_active = TRUE`,
    [site_id]
  )

  if (!site) {
    throw createError({ statusCode: 404, message: 'ไม่พบ site นี้' })
  }

  if (site.user_id === payload.userId) {
    throw createError({ statusCode: 400, message: 'ไม่สามารถคลิก site ของตัวเองได้' })
  }

  // Check if already clicked today
  const existingClick = await queryOne(
    'SELECT id FROM clicks WHERE site_id = ? AND clicker_user_id = ? AND DATE(clicked_at) = CURDATE()',
    [site_id, payload.userId]
  )

  if (existingClick) {
    throw createError({ statusCode: 400, message: 'คุณคลิก site นี้ไปแล้ววันนี้' })
  }

  // Check owner has enough points
  if (site.owner_points < site.cpc) {
    throw createError({ statusCode: 400, message: 'เจ้าของ site มี points ไม่เพียงพอ' })
  }

  // Get clicker's VIP status for bonus
  const clicker = await queryOne('SELECT is_vip FROM users WHERE id = ?', [payload.userId])
  const vipBonus = clicker?.is_vip ? 1.2 : 1
  const pointsEarned = Math.floor(site.cpc * vipBonus)

  // Record click
  await insert(
    'INSERT INTO clicks (site_id, clicker_user_id, points_earned) VALUES (?, ?, ?)',
    [site_id, payload.userId, pointsEarned]
  )

  // Update clicker points and hits
  await execute(
    `UPDATE users SET points = points + ?, hits_today = hits_today + 1, last_hit_date = CURDATE() WHERE id = ?`,
    [pointsEarned, payload.userId]
  )

  // Deduct from owner
  await execute(
    'UPDATE users SET points = points - ? WHERE id = ?',
    [site.cpc, site.owner_id]
  )

  // Update site stats
  await execute(
    `UPDATE sites SET total_clicks = total_clicks + 1, daily_clicks = daily_clicks + 1, last_click_date = CURDATE() WHERE id = ?`,
    [site_id]
  )

  // Record transactions
  await insert(
    'INSERT INTO transactions (user_id, amount, type, description, reference_id) VALUES (?, ?, "earn", ?, ?)',
    [payload.userId, pointsEarned, `คลิก site #${site_id}`, site_id]
  )
  await insert(
    'INSERT INTO transactions (user_id, amount, type, description, reference_id) VALUES (?, ?, "spend", ?, ?)',
    [site.owner_id, -site.cpc, `ได้รับคลิกจาก site #${site_id}`, site_id]
  )

  // Get updated user data
  const updatedUser = await queryOne('SELECT points, hits_today FROM users WHERE id = ?', [payload.userId])

  return {
    success: true,
    message: `ได้รับ ${pointsEarned} points!`,
    points_earned: pointsEarned,
    new_points: updatedUser.points,
    hits_today: updatedUser.hits_today
  }
})
