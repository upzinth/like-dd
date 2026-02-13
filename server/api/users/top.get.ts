import { query } from '../../utils/database'

export default defineEventHandler(async () => {
  // Get top 30 users who clicked today
  const users = await query(
    `SELECT 
       u.id, 
       u.username, 
       u.hits_today, 
       u.is_vip,
       CASE 
         WHEN @rownum := @rownum + 1 THEN
           CASE 
             WHEN @rownum = 1 THEN 500
             WHEN @rownum = 2 THEN 300
             WHEN @rownum = 3 THEN 200
             WHEN @rownum <= 10 THEN 100
             WHEN @rownum <= 20 THEN 50
             WHEN @rownum <= 30 THEN 25
             ELSE 0
           END
       END as potential_reward
     FROM users u, (SELECT @rownum := 0) r
     WHERE u.hits_today > 0 AND u.last_hit_date = CURDATE()
     ORDER BY u.hits_today DESC
     LIMIT 30`
  )

  return {
    success: true,
    users
  }
})
