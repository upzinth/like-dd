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

  // Send test email to the authenticated user
  const result = await sendEmail({
    to: payload.email,
    subject: 'ทดสอบการส่งอีเมล - Like-DD',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #8b5cf6;">👑 ทดสอบการส่งอีเมล</h2>
        <p>สวัสดี <strong>${payload.username}</strong>,</p>
        <p>นี่คืออีเมลทดสอบจากระบบ Like-DD</p>
        <p>หากคุณได้รับอีเมลนี้ แสดงว่าการตั้งค่า SMTP ทำงานถูกต้องแล้ว!</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 10px; margin: 20px 0;">
          <p style="margin: 0;"><strong>ข้อมูลการทดสอบ:</strong></p>
          <p style="margin: 10px 0 0 0;">เวลา: ${new Date().toLocaleString('th-TH')}</p>
          <p style="margin: 5px 0 0 0;">ผู้ใช้: ${payload.username}</p>
          <p style="margin: 5px 0 0 0;">อีเมล: ${payload.email}</p>
        </div>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="color: #6b7280; font-size: 12px;">
          อีเมลนี้ส่งโดยอัตโนมัติจาก Like-DD
        </p>
      </div>
    `
  })

  if (!result.success) {
    throw createError({
      statusCode: 500,
      message: result.message
    })
  }

  return {
    success: true,
    message: 'ส่งอีเมลทดสอบสำเร็จ กรุณาตรวจสอบ inbox ของคุณ',
    sentTo: payload.email
  }
})
