import { hashPassword, generateToken } from '../../utils/auth'
import { query, insert } from '../../utils/database'
import { sendWelcomeEmail, sendVerificationEmail } from '../../utils/mailer'
import { createEmailVerificationToken } from '../../utils/emailVerification'

export default defineEventHandler(async (event) => {
  console.log('Register API called')
  
  try {
    const body = await readBody(event)
    console.log('Request body:', { username: body.username, email: body.email })
    
    const { username, email, password } = body

    // Validation
    if (!username || !email || !password) {
      throw createError({
        statusCode: 400,
        message: 'กรุณากรอกข้อมูลให้ครบถ้วน'
      })
    }

  if (username.length < 3 || username.length > 50) {
    throw createError({
      statusCode: 400,
      message: 'Username ต้องมี 3-50 ตัวอักษร'
    })
  }

  if (password.length < 6) {
    throw createError({
      statusCode: 400,
      message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'
    })
  }

  // Check if email/username already exists
  const existingUser = await query(
    'SELECT id FROM users WHERE email = ? OR username = ?',
    [email, username]
  )

  if (existingUser.length > 0) {
    throw createError({
      statusCode: 400,
      message: 'Email หรือ Username นี้มีผู้ใช้งานแล้ว'
    })
  }

  // Hash password and create user
  const passwordHash = await hashPassword(password)
  
  const userId = await insert(
    'INSERT INTO users (username, email, password_hash, points) VALUES (?, ?, ?, 100)',
    [username, email, passwordHash]
  )

  // Create initial transaction for bonus points (pending until email verified)
  await insert(
    'INSERT INTO transactions (user_id, amount, type, description) VALUES (?, 100, "bonus", "Welcome bonus points (pending verification)")',
    [userId]
  )

  // Generate token
  const token = generateToken({ userId, email, username })

  // Create email verification token
  const verificationToken = await createEmailVerificationToken(userId)

  // Send verification email (don't wait for it)
  sendVerificationEmail(email, username, verificationToken).catch(err => {
    console.error('Failed to send verification email:', err)
  })

    return {
      success: true,
      message: 'สมัครสมาชิกสำเร็จ! กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชี',
      user: {
        id: userId,
        username,
        email,
        points: 100,
        is_vip: false,
        hits_today: 0,
        email_verified: false
      },
      token
    }
  } catch (error: any) {
    console.error('Register API error:', error)
    throw error
  }
})
