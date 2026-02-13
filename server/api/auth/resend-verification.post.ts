import { verifyToken, extractToken } from '../../utils/auth'
import { queryOne } from '../../utils/database'
import { resendVerificationEmail, createEmailVerificationToken } from '../../utils/emailVerification'
import { sendVerificationEmail } from '../../utils/mailer'

export default defineEventHandler(async (event) => {
  // Verify authentication
  const authHeader = getHeader(event, 'Authorization')
  const token = extractToken(authHeader)

  if (!token) {
    throw createError({ statusCode: 401, message: 'กรุณาเข้าสู่ระบบ' })
  }

  const payload = verifyToken(token)
  if (!payload) {
    throw createError({ statusCode: 401, message: 'Token ไม่ถูกต้อง' })
  }

  // Get user info
  const user = await queryOne<
    { id: number; email: string; username: string; email_verified: boolean }
  >(
    'SELECT id, email, username, email_verified FROM users WHERE id = ?',
    [payload.userId]
  )

  if (!user) {
    throw createError({ statusCode: 404, message: 'ไม่พบผู้ใช้' })
  }

  if (user.email_verified) {
    throw createError({
      statusCode: 400,
      message: 'อีเมลนี้ได้รับการยืนยันแล้ว'
    })
  }

  // Create new verification token
  const tokenResult = await resendVerificationEmail(user.id)

  if (!tokenResult.success || !tokenResult.token) {
    throw createError({
      statusCode: 500,
      message: tokenResult.message
    })
  }

  // Send verification email
  const emailResult = await sendVerificationEmail(
    user.email,
    user.username,
    tokenResult.token
  )

  if (!emailResult.success) {
    throw createError({
      statusCode: 500,
      message: 'ไม่สามารถส่งอีเมลได้ กรุณาลองใหม่ภายหลัง'
    })
  }

  return {
    success: true,
    message: 'ส่งอีเมลยืนยันใหม่สำเร็จ กรุณาตรวจสอบ inbox ของคุณ'
  }
})
