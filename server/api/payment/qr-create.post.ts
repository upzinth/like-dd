import { verifyToken, extractToken } from '../../utils/auth'

// QR Pay API Configuration
const QRPAY_TOKEN = 'be565655b8e3be8f10cc43101459862f'
const QRPAY_BASE_URL = 'https://ro.debug-pay.com/api/payment'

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
  const { amount, points } = body

  if (!amount || !points) {
    throw createError({ statusCode: 400, message: 'กรุณาระบุจำนวนเงินและ points' })
  }

  // Generate unique reference ID
  const refId = `KL${payload.userId}${Date.now()}`

  // The API returns PNG binary directly, so we just need to build the URL
  // Frontend will use this URL in an <img> tag
  const qrImageUrl = `${QRPAY_BASE_URL}/${QRPAY_TOKEN}/${refId}/${amount}`

  console.log('Generated QR URL:', qrImageUrl)

  // Try to save to database, but don't fail if database is not ready
  try {
    const { insert } = await import('../../utils/database')
    await insert(
      `INSERT INTO transactions (user_id, amount, type, description, reference_id) 
       VALUES (?, ?, 'pending', ?, ?)`,
      [payload.userId, points, `รอชำระ QR Pay ฿${amount}`, refId]
    )
  } catch (dbError) {
    console.log('Database not ready, skipping transaction record')
  }

  return {
    success: true,
    refId,
    amount,
    points,
    qrImageUrl
  }
})
