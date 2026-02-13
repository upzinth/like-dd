import { query } from '../utils/database'

export default defineEventHandler(async () => {
  const types = await query(
    'SELECT id, name, slug, icon, color, points_per_action FROM site_types WHERE is_active = TRUE ORDER BY sort_order'
  )

  return {
    success: true,
    types
  }
})
