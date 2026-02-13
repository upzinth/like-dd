import { sendEmail } from '../../utils/mailer'
import { verifyToken, extractToken } from '../../utils/auth'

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

  const body = await readBody(event)
  const { to, subject, text, html } = body

  // Validation
  if (!to || !subject) {
    throw createError({
      statusCode: 400,
      message: 'กรุณาระบุผู้รับ (to) และหัวข้อ (subject)'
    })
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(to)) {
    throw createError({
      statusCode: 400,
      message: 'รูปแบบอีเมลไม่ถูกต้อง'
    })
  }

  // Send email
  const result = await sendEmail({
    to,
    subject,
    text,
    html
  })

  if (!result.success) {
    throw createError({
      statusCode: 500,
      message: result.message
    })
  }

  return {
    success: true,
    message: result.message
  }
})
