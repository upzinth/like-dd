import { verifyPassword, generateToken } from '../../utils/auth'
import { queryOne } from '../../utils/database'

interface User {
  id: number
  username: string
  email: string
  password_hash: string
  points: number
  is_vip: boolean
  hits_today: number
  email_verified: boolean
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  const { email, password } = body

  // Validation
  if (!email || !password) {
    throw createError({
      statusCode: 400,
      message: 'กรุณากรอก Email และรหัสผ่าน'
    })
  }

  // Find user by email
  const user = await queryOne<User>(
    'SELECT id, username, email, password_hash, points, is_vip, hits_today, email_verified FROM users WHERE email = ?',
    [email]
  )

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Email หรือรหัสผ่านไม่ถูกต้อง'
    })
  }

  // Verify password
  const isValid = await verifyPassword(password, user.password_hash)

  if (!isValid) {
    throw createError({
      statusCode: 401,
      message: 'Email หรือรหัสผ่านไม่ถูกต้อง'
    })
  }

  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    username: user.username
  })

  return {
    success: true,
    message: 'เข้าสู่ระบบสำเร็จ',
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      points: user.points,
      is_vip: user.is_vip,
      hits_today: user.hits_today,
      email_verified: user.email_verified
    },
    token
  }
})
